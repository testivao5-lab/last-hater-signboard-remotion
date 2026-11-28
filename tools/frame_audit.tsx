// Automated framing audit: replays every shot through the real camera pipeline
// (scene cam → slow push → headroom → clampCam) and reports, per shot and actor:
//   sliver   – a head partially cut by the left/right frame edge
//   topcut   – head top cut by the upper frame edge while the eyes are visible
//   headless – body in frame but head fully outside for > 2.5 s (long hands-only insert)
//   overlap  – two standing actors interpenetrating
//   empty    – no actor head visible for > 6 s (possible dead shot)
// Build+run: npx esbuild tools/frame_audit.tsx --bundle --platform=node --jsx=automatic \
//              --outfile=/tmp/frame_audit.cjs --log-level=warning && node /tmp/frame_audit.cjs
import { SCENES } from '../src/scenes';
import { makeCtx, headroom, clampCam, sideroom, headX, SIGN_BOX, SHELF_BOX, PLAQUE_BOX } from '../src/scenes/kit';
import { FPS, SCENE_COUNT, sceneDur, sceneStart } from '../src/lib/story';
import { CHARS } from '../src/art/Person';
import type { ActorSpec } from '../src/art/Person';
import { clamp } from '../src/lib/anim';

type Run = { shot: number; kind: string; who: string; t0: number; t1: number; info: string; cam?: string };
let CUR = '';
const runs: Run[] = [];
const open: Record<string, Run> = {};
const STEP = 3;
const mark = (key: string, on: boolean, shot: number, kind: string, who: string, t: number, info = '') => {
  const r = open[key];
  if (on) {
    if (r && t - r.t1 <= (STEP / FPS) * 1.6) r.t1 = t;
    else {
      if (r) runs.push(r);
      open[key] = { shot, kind, who, t0: t, t1: t, info, cam: CUR };
    }
  }
};

for (let i = 0; i < SCENE_COUNT; i++) {
  const s0 = sceneStart(i);
  const d = sceneDur(i);
  for (let f = Math.ceil(s0 * FPS); f < Math.floor((s0 + d) * FPS) - 10; f += STEP) {
    const g = f / FPS;
    const t = g - s0;
    const out = SCENES[i](makeCtx(i, d, g));
    const prog = clamp(t / Math.max(0.1, d));
    const zMul = 1 + 0.025 * prog * prog * (3 - 2 * prog);
    const [cx0, cy0, z0] = sideroom(out.cam, out.actors, zMul);
    const zp = z0 * zMul;
    const [cx, cy, z] = clampCam(headroom([cx0, cy0, zp], out.actors));
    CUR = `${cx0.toFixed(0)},${cy0.toFixed(0)},${z0.toFixed(2)} x@${out.actors.map((a) => a.id + Math.round(a.x)).join(' ')}`;
    const scr = (x: number, y: number) => [(x - cx) * z + 960, (y - cy) * z + 540];
    let anyHead = false;
    const vis: { a: ActorSpec; s: number }[] = [];
    for (const a of out.actors) {
      if ((a.op ?? 1) < 0.5) continue;
      const s = (a.scale ?? 1) * (CHARS[a.id]?.height ?? 1);
      const y = a.y ?? 930;
      const headTop = y + (a.sit ?? 0) - 700 * s;
      const hc = headTop + 100 * s;
      const R = 92 * s * z;
      const [X, Y] = scr(headX(a), hc);
      const [, Yfeet] = scr(a.x, y);
      const bodyInX = X > -40 * z && X < 1920 + 40 * z;
      const headVisible = X + R > 0 && X - R < 1920 && Y + R > 0 && Y - R < 1080;
      if (headVisible && X > 0 && X < 1920 && Y > 0 && Y < 1080) anyHead = true;
      const key = `${i}${a.id}`;
      // sliver: head partially cut at a side edge (worse the smaller the visible part)
      const cutL = X - R < 0 && X + R > 0;
      const cutR = X + R > 1920 && X - R < 1920;
      const visFrac = cutL ? (X + R) / (2 * R) : cutR ? (1920 - (X - R)) / (2 * R) : 1;
      mark(key + 'sl', a.walk == null && (cutL || cutR) && Y > 0 && Y < 1080 && visFrac < 0.85, i, 'sliver', a.id, t, `vis ${(visFrac * 100).toFixed(0)}%`);
      // body strip: head is out at the side but a thin strip of torso pokes into frame
      {
        const BH = 125 * s * z; // torso + arms + loose clothing
        const [Xb, Yb] = scr(a.x, y - 380 * s);
        const headOutSide = X + R <= 0 || X - R >= 1920;
        const hs = [a.hf, a.hr].filter((h): h is [number, number] => !!h).map((h) => scr(h[0], h[1])[0]);
        const L = Math.min(Xb - BH, ...hs.map((v) => v - 24 * z));
        const Rr = Math.max(Xb + BH, ...hs.map((v) => v + 24 * z));
        const strip = Xb < 960 ? Rr : 1920 - L;
        mark(key + 'bs', a.walk == null && headOutSide && Yb > 0 && Yb < 1080 && strip > 6 && strip < Math.max(BH * 1.2, (Rr - L) * 0.6), i, 'bodystrip', a.id, t, `px ${strip.toFixed(0)}`);
      }
      // top cut with eyes in frame
      const eyesY = scr(a.x, headTop + 125 * s)[1];
      mark(key + 'tc', bodyInX && Y - R < -12 && eyesY > 0, i, 'topcut', a.id, t);
      // headless body
      mark(key + 'hl', bodyInX && Y + R < 0 && Yfeet > 0, i, 'headless', a.id, t);
      for (const [hn, hp] of [['hf', a.hf], ['hr', a.hr]] as const) {
        if (!hp) continue;
        const dd = Math.hypot(hp[0] - a.x, hp[1] - hc);
        mark(key + hn + 'hh', headVisible && dd < 95 * s, i, 'handhead', `${a.id}.${hn}`, t, `d ${dd.toFixed(0)}`);
      }
      if (a.walk == null && bodyInX && headVisible) vis.push({ a, s });
      // signhead: a head touching / sitting under / covering a wall sign (tangent or overlap)
      {
        const boxes = out.signBoxes ?? (out.bg === 'workshop' ? [SHELF_BOX, PLAQUE_BOX] : []);
        const hx = headX(a);
        const Rw = 96 * s;
        for (const [bi, b] of boxes.entries()) {
          const [bx0, by0] = scr(b.x0, b.y0);
          const [bx1, by1] = scr(b.x1, b.y1);
          const vw = Math.max(0, Math.min(bx1, 1920) - Math.max(bx0, 0));
          const vh = Math.max(0, Math.min(by1, 1080) - Math.max(by0, 0));
          const visA = (vw * vh) / Math.max(1, (bx1 - bx0) * (by1 - by0));
          const m = 34;
          const ox = Math.min(hx + Rw + m, b.x1) - Math.max(hx - Rw - m, b.x0);
          const top = hc - Rw;
          const bad = y > 700 && visA > 0.25 && headVisible && ox > 0 && top < b.y1 + 48 && hc + Rw > b.y0;
          mark(key + 'sg' + bi, bad, i, 'signhead', a.id, t, `box${bi} ox ${ox.toFixed(0)} gap ${(top - b.y1).toFixed(0)}`);
        }
      }
    }
    for (let p = 0; p < vis.length; p++)
      for (let q = p + 1; q < vis.length; q++) {
        const A = vis[p], B = vis[q];
        const dx = Math.abs(A.a.x - B.a.x);
        const lim = 62 * (A.s + B.s);
        const sameDepth = Math.abs((A.a.y ?? 930) - (B.a.y ?? 930)) < 40;
        mark(`${i}${A.a.id}${B.a.id}ov`, sameDepth && dx < lim, i, 'overlap', `${A.a.id}/${B.a.id}`, t, `dx ${dx.toFixed(0)}`);
      }
    mark(`${i}empty`, !anyHead, i, 'empty', '-', t);
  }
  for (const k of Object.keys(open)) {
    runs.push(open[k]);
    delete open[k];
  }
}
const minDur: Record<string, number> = { sliver: 0.5, topcut: 0.3, headless: 2.5, overlap: 0.3, empty: 6, handhead: 0.6, bodystrip: 0.4, signhead: 0.4 };
const rep = runs.filter((r) => r.t1 - r.t0 >= minDur[r.kind]).sort((a, b) => a.shot - b.shot || a.t0 - b.t0);
for (const r of rep)
  console.log(`SH${String(r.shot + 1).padStart(2, '0')} ${r.kind.padEnd(8)} ${r.who.padEnd(6)} ${r.t0.toFixed(1)}-${r.t1.toFixed(1)}s (f${Math.round((sceneStart(r.shot) + r.t0) * FPS)}) ${r.info} cam@${r.cam ?? ''}`);
console.log('total issues', rep.length);
