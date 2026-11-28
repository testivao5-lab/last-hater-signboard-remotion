// Derives src/data/sfx.json from the actual scene animation, so every Foley hit lands on the
// frame where the action is visible (footfalls on walk-cycle contacts, brush strokes while the
// painting hand moves, paper/notebook handling, board hangs, camera flashes, sitting down …).
// Build+run:  npx esbuild tools/sfx_extract.tsx --bundle --platform=node --keep-names \
//               --outfile=/tmp/sfx_extract.cjs --log-level=warning && node /tmp/sfx_extract.cjs
import React from 'react';
import { writeFileSync } from 'node:fs';
import { SCENES } from '../src/scenes';
import { makeCtx } from '../src/scenes/kit';
import { FPS, SCENE_COUNT, sceneDur, sceneStart } from '../src/lib/story';
import { walkKeys } from '../src/lib/act';
import { SEGMENTS } from '../src/data/timeline';
import type { ActorSpec } from '../src/art/Person';

type Ev = { t: number; type: string; gain?: number; n?: number; gap?: number };
const events: Ev[] = [];
const beds: { t0: number; t1: number; type: string }[] = [];
const TOTAL = sceneStart(SCENE_COUNT - 1) + sceneDur(SCENE_COUNT - 1);
const last: Record<string, number> = {};
const push = (key: string, e: Ev, minGap = 0) => {
  if (last[key] !== undefined && e.t - last[key] < minGap) return;
  last[key] = e.t;
  events.push({ ...e, t: +e.t.toFixed(3) });
};

/** walk every React element in a tree */
function visit(node: unknown, fn: (el: React.ReactElement) => void) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) return node.forEach((n) => visit(n, fn));
  const el = node as React.ReactElement;
  if (!('props' in el)) return;
  fn(el);
  const p = el.props as Record<string, unknown>;
  if (p && p.children) visit(p.children, fn);
}
const nameOf = (el: React.ReactElement) => {
  const ty = el.type as unknown as { name?: string; displayName?: string } | string;
  return typeof ty === 'string' ? ty : ty?.displayName || ty?.name || '';
};

for (let i = 0; i < SCENE_COUNT; i++) {
  const s0 = sceneStart(i);
  const d = sceneDur(i);
  const f0 = Math.ceil(s0 * FPS);
  const f1 = Math.floor((s0 + d) * FPS);
  const prev: Record<string, { ph?: number; hf?: [number, number] | null; paper?: boolean; notebook?: boolean; sit?: number; x?: number }> = {};
  const propPrev: Record<string, { y: number; moving: boolean }> = {};
  const flashes = new Set<number>();
  let bed = '';
  for (let f = f0; f <= f1; f++) {
    const g = f / FPS;
    const c = makeCtx(i, d, g);
    const out = SCENES[i](c);
    if (f === f0) {
      const pal = out.pal as unknown as { name?: string } | undefined;
      bed =
        out.bg === 'workshop'
          ? 'workshop'
          : out.bg === 'bookshop'
            ? 'bookshop'
            : out.bg === 'courtyard'
              ? 'night'
              : i <= 1
                ? 'dawn'
                : 'market';
      void pal;
    }
    // ---- actors
    out.actors.forEach((a: ActorSpec, ai) => {
      const k = `${a.id}${ai}`;
      const p = (prev[k] ??= {});
      const near = a.z === 'front' ? 0 : -3;
      // footfalls on every contact (phase crosses k·π) while the walk cycle is blended in
      if (a.walk !== undefined && a.walk !== null && (a.walkBlend ?? 1) > 0.45) {
        const ph = Math.floor(a.walk / Math.PI);
        if (p.ph !== undefined && ph !== p.ph && (a.op ?? 1) > 0.3) push(`st${k}`, { t: g, type: 'steps', n: 1, gain: near + (a.id.startsWith('K') ? -3 : 0) }, 0.22);
        p.ph = ph;
      } else p.ph = undefined;
      // brush strokes: painting hand moving with a brush
      if (a.brush && a.hf && p.hf) {
        const v = Math.hypot(a.hf[0] - p.hf[0], a.hf[1] - p.hf[1]) * FPS;
        if (v > 70 && v < 900 && !a.walk) push(`br${k}`, { t: g, type: 'brush', gain: -1 }, 0.75);
      }
      p.hf = a.hf ?? null;
      // paper / notebook handling
      if (p.paper !== undefined && !!a.paper !== p.paper) push(`pa${k}`, { t: g, type: 'paper' }, 0.6);
      p.paper = !!a.paper;
      if (p.notebook !== undefined && !!a.notebook !== p.notebook) push(`nb${k}`, { t: g, type: 'page' }, 0.6);
      p.notebook = !!a.notebook;
      // sitting down / getting up
      const sit = a.sit ?? 0;
      if (p.sit !== undefined && ((p.sit < 60 && sit >= 60) || (p.sit >= 60 && sit < 60))) push(`si${k}`, { t: g, type: 'creak', gain: -2 }, 1);
      p.sit = sit;
    });
    // ---- props & background elements
    const scan = (tree: unknown, tag: string) =>
      visit(tree, (el) => {
        const nm = nameOf(el);
        const pr = el.props as Record<string, unknown>;
        if (/Signboard|JalalShopBoard|MiniBoard/.test(nm) && typeof pr.y === 'number') {
          const key = `${tag}${nm}`;
          const pp = propPrev[key];
          const y = pr.y as number;
          if (pp) {
            const moving = Math.abs(y - pp.y) > 0.6;
            if (moving && !pp.moving) push(`rp${key}`, { t: g, type: 'rope' }, 1.5);
            if (!moving && pp.moving) push(`bd${key}`, { t: g, type: 'board', gain: -2 }, 1.5);
            pp.moving = moving;
            pp.y = y;
          } else propPrev[key] = { y, moving: false };
        }
        if (nm === 'Passer' && Array.isArray(pr.keys)) {
          const t = pr.t as number;
          const w = walkKeys(t, pr.keys as [number, number][], 46, (pr.scale as number) ?? 1);
          const key = `ps${pr.id}${pr.seed}`;
          const pp = (prev[key] ??= {});
          if (w.walk !== null && w.walkBlend > 0.45 && w.x > -60 && w.x < 1980) {
            const ph = Math.floor(w.walk / Math.PI);
            if (pp.ph !== undefined && ph !== pp.ph) push(`st${key}`, { t: g, type: 'steps', n: 1, gain: -5 }, 0.22);
            pp.ph = ph;
          } else pp.ph = undefined;
        }
        if (nm === 'Flash' && Array.isArray(pr.at)) (pr.at as number[]).forEach((x) => flashes.add(s0 + x));
        if (nm === 'Rickshaw' && typeof pr.x === 'number') {
          const key = 'rick';
          const pp = (prev[key] ??= {});
          if (pp.x !== undefined && Math.abs((pr.x as number) - pp.x) > 0.5) push('wh', { t: g, type: 'wheels', gain: -2 }, 3.0);
          pp.x = pr.x as number;
        }
      });
    scan(out.props, 'p');
    scan(out.bgFront, 'b');
    scan(out.front, 'f');
  }
  flashes.forEach((t) => push(`fl${t}`, { t: t - 0.05, type: 'shutter', gain: -4 }));
  beds.push({ t0: +s0.toFixed(3), t1: +(s0 + d).toFixed(3), type: bed });
}

// ---- story-specific cues the animation alone cannot reveal (anchored to narration lines)
const seg = (line: number, k = 0) => SEGMENTS.filter((s) => s.line === line)[k];
const at = (line: number, k: number, off: number, type: string, gain?: number) => {
  const s = seg(line, k);
  if (s) events.push({ t: +(s.t0 + off).toFixed(3), type, ...(gain !== undefined ? { gain } : {}) });
};
at(273, 0, 0.6, 'bell', -1); // SH33 rickshaw bell as it rolls up
at(273, 0, 2.6, 'bell', -5);
at(17, 0, 0.3, 'glass', -2); // SH01/02 tea stall glass clinks
at(17, 0, 3.1, 'glass', -5);
at(221, 1, 0.1, 'sigh', -6); // SH26 shared laugh breath
at(263, 0, 0.4, 'sigh', -3); // SH31 Jalal's irritated exhale
at(359, 0, 0.1, 'sigh', -6); // SH39 laugh

events.sort((a, b) => a.t - b.t);
// merge consecutive identical beds
const merged: typeof beds = [];
for (const b of beds) {
  const m = merged[merged.length - 1];
  if (m && m.type === b.type && Math.abs(m.t1 - b.t0) < 0.05) m.t1 = b.t1;
  else merged.push({ ...b });
}
writeFileSync('src/data/sfx.json', JSON.stringify({ total: +TOTAL.toFixed(3), beds: merged, events }, null, 0));
const counts: Record<string, number> = {};
events.forEach((e) => (counts[e.type] = (counts[e.type] ?? 0) + 1));
console.log('beds', merged.length, 'events', events.length, counts);
