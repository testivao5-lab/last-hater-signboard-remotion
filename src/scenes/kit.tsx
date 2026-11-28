import React from 'react';
import { ActorSpec, CHARS } from '../art/Person';
import { Pal } from '../art/palette';
import { clamp, easeInOut, sway, V2 } from '../lib/anim';
import { segEnd, segStart, sceneStart } from '../lib/story';

export type Cam = [number, number, number];
export const WIDE: Cam = [960, 540, 1];
export const onX = (x: number, z = 2.2, cy = 470): Cam => [x, cy, z];

export interface Shot {
  d: number;
  a: Cam;
  b?: Cam;
}

export function camSeq(t: number, shots: Shot[], totalDur?: number): Cam {
  let t0 = 0;
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    const last = i === shots.length - 1;
    const dur = last && s.d >= 90 && totalDur !== undefined ? Math.max(0.2, totalDur - t0) : s.d;
    if (t < t0 + dur || last) {
      const p = easeInOut(clamp((t - t0) / dur));
      const b = s.b ?? s.a;
      const out: Cam = [
        s.a[0] + (b[0] - s.a[0]) * p,
        s.a[1] + (b[1] - s.a[1]) * p,
        s.a[2] + (b[2] - s.a[2]) * p,
      ];
      // remember the move this frame belongs to, so composition fixes can be planned per move
      (out as CamWithSeg).seg = { a: s.a, b, p };
      return out;
    }
    t0 += dur;
  }
  return WIDE;
}

export function headroom(cam: Cam, actors: ActorSpec[]): Cam {
  const [cx, cy, z] = cam;
  const half = 960 / z;
  const topY = cy - 540 / z;
  let shift = 0;
  for (const a of actors) {
    const d = CHARS[a.id];
    const s = (a.scale ?? 1) * d.height;
    const headTop = (a.y ?? 930) + (a.sit ?? 0) - 700 * s;
    const eyesOut = headTop + 125 * s;
    const inView = clamp((half - 30 - Math.abs(headX(a) - cx)) / 120);
    const solid = clamp(((a.op ?? 1) - 0.2) / 0.5);
    const notMacro = clamp((eyesOut - topY) / 40);
    const need = Math.max(0, topY - (headTop - 22));
    shift = Math.max(shift, need * inView * solid * notMacro);
  }
  return [cx, cy - shift, z];
}

/** world x of an actor's head centre (upper body pivots at the hip when leaning) */
export const headX = (a: ActorSpec): number =>
  a.x + (a.flip ? -1 : 1) * Math.sin(((a.lean ?? 0) * Math.PI) / 180) * 314 * (a.scale ?? 1) * (CHARS[a.id]?.height ?? 1);

export type CamWithSeg = Cam & { seg?: { a: Cam; b: Cam; p: number } };

/** Side-edge composition rule: never slice a head at the left/right frame edge.
 *  For each standing, visible actor whose head would be partially cut, the camera is nudged
 *  either to include the whole head or to drop it out of frame — whichever is cheaper.
 *  The nudge is planned at both ends of the current camera move and interpolated, so it is
 *  continuous within a move (no jumps during pans). */
function sideShift(cam: Cam, actors: ActorSpec[]): number {
  const z = Math.max(1.012, cam[2]);
  const half = 960 / z;
  const lo = half + 3;
  const hi = 1920 - half - 3;
  const cx0 = cam[0];
  const cx = clamp(cx0, lo, hi); // plan in the space the camera can really reach
  const heads = actors
    .filter((a) => (a.op ?? 1) > 0.5 && (a.walk == null || (a.walkBlend ?? 1) < 0.3))
    .map((a) => {
      const r = 96 * (a.scale ?? 1) * (CHARS[a.id]?.height ?? 1) + 10 / z;
      const hx = headX(a);
      const bw = 125 * (a.scale ?? 1) * (CHARS[a.id]?.height ?? 1);
      // hands that reach out (pointing, offering) widen the silhouette
      const hxs = [a.hf, a.hr].filter((h): h is [number, number] => !!h).map((h) => h[0]);
      const bl = Math.min(a.x - bw, ...hxs.map((v) => v - 60));
      const br = Math.max(a.x + bw, ...hxs.map((v) => v + 60));
      return { l: hx - r, r: hx + r, w: 2 * r, bl, br };
    });
  const badness = (sh: number) => {
    const c = clamp(cx + sh, lo, hi);
    const vl = c - half;
    const vr = c + half;
    let b = 0;
    for (const h of heads) {
      const vis = Math.max(0, Math.min(h.r, vr) - Math.max(h.l, vl)) / h.w;
      if (vis > 0.02 && vis < 0.98) b += Math.min(vis, 1 - vis) * 4 + 0.2;
      else if (vis <= 0.02) {
        // head is out: a thin strip of torso/arm poking in at the edge reads as a mistake
        const strip = Math.max(0, Math.min(h.br, vr) - Math.max(h.bl, vl)) / (h.br - h.bl);
        if (strip > 0.005 && strip < 0.6) b += 0.15 + strip * 1.5;
      }
    }
    return b + Math.abs(sh) / half;
  };
  const lim = half * 0.32;
  const cands = [0];
  for (const h of heads) {
    const m = 6 / z;
    cands.push(h.l - (cx - half) - m, h.r - (cx - half) + m, h.r - (cx + half) + m, h.l - (cx + half) - m);
    cands.push(h.br - (cx - half) + m, h.bl - (cx + half) - m);
  }
  let best = 0;
  let bestB = badness(0);
  for (const c of cands) {
    if (Math.abs(c) > lim) continue;
    const b = badness(c);
    if (b < bestB - 1e-6) {
      bestB = b;
      best = c;
    }
  }
  return clamp(cx + best, lo, hi) - cx0;
}

export function sideroom(cam: CamWithSeg, actors: ActorSpec[], zMul = 1): Cam {
  const seg = cam.seg;
  const zed = (c: Cam): Cam => [c[0], c[1], c[2] * zMul];
  let sh: number;
  if (seg && Math.abs(seg.a[0] - seg.b[0]) + Math.abs(seg.a[2] - seg.b[2]) * 400 > 1) {
    sh = lerpN(sideShift(zed(seg.a), actors), sideShift(zed(seg.b), actors), seg.p);
  } else sh = sideShift(zed(cam), actors);
  return [cam[0] + sh, cam[1], cam[2]];
}
const lerpN = (a: number, b: number, p: number) => a + (b - a) * p;

/** keep the virtual camera inside the 1920×1080 world (no empty bands at the frame edges) */
export function clampCam(cam: Cam): Cam {
  const [cx, cy] = cam;
  const z = Math.max(1.012, cam[2]); // tiny overscan hides handheld drift/roll at the borders
  const hw = 960 / z + 3;
  const hh = 540 / z + 3;
  return [clamp(cx, hw, 1920 - hw), clamp(cy, hh, 1080 - hh), z];
}

export interface SceneOut {
  bg: 'workshop' | 'bazaar' | 'bookshop' | 'courtyard';
  pal: Pal;
  cam: Cam;
  actors: ActorSpec[];
  bgFront?: React.ReactNode;
  props?: React.ReactNode;
  front?: React.ReactNode;
  worktable?: boolean;
  bgProps?: Record<string, unknown>;
}

export interface Ctx {
  t: number; // seconds since shot start
  d: number; // shot duration in seconds
  g: number; // global seconds
  T: (line: number, k?: number) => number;
  E: (line: number, k?: number) => number;
  cam: (shots: Shot[]) => Cam;
}

export const makeCtx = (scene: number, d: number, g: number): Ctx => {
  const s0 = sceneStart(scene);
  return {
    t: g - s0,
    d,
    g,
    T: (line, k = 0) => segStart(line, k) - s0,
    E: (line, k = -1) => segEnd(line, k) - s0,
    cam: (shots) => camSeq(g - s0, shots, d),
  };
};

export const WORKTABLE_Y = 638;
export const FLOOR = 930;
export const SIGN_MOUNT_POS: V2 = [1100, 238];

/** Jalal Chacha painting letters on the worktable with controlled arcs */
export function jalalPaint(
  t0: number,
  o: Partial<ActorSpec> = {},
  stop = false,
  paintColor = '#ffe054',
): ActorSpec {
  const t = Math.max(0, t0);
  const cyc = (t * 0.28) % 1;
  const along = cyc < 0.84 ? cyc / 0.84 : 1 - (cyc - 0.84) / 0.16;
  const sx = stop ? 0 : -45 + along * 96 + Math.sin(t * 7.5) * 4;
  const sy = stop ? 0 : Math.sin(t * 11.2) * 3.5;
  return {
    id: 'J',
    x: 1380,
    flip: true,
    expr: 'neutral',
    lean: stop ? 4 : 12 + along * 1.5,
    tilt: stop ? 2 : 7 + Math.sin(t * 0.9) * 1.2,
    lookY: 0.78,
    look: -0.35 - along * 0.15,
    hf: [1295 + sx, WORKTABLE_Y - 18 + sy],
    hr: [1455, WORKTABLE_Y - 12],
    brush: true,
    brushPaint: paintColor,
    ...o,
  };
}

export function walkTo(
  t: number,
  x0: number,
  x1: number,
  ts: number,
  te: number,
): { x: number; walk: number | null; blend: number; flip: boolean } {
  const dur = Math.max(0.1, te - ts);
  const p = easeInOut(clamp((t - ts) / dur));
  const x = x0 + (x1 - x0) * p;
  const moving = t > ts && t < te;
  const blend = moving
    ? Math.min(easeInOut(clamp((t - ts) / 0.35)), easeInOut(clamp((te - t) / 0.45)))
    : 0;
  return { x, walk: moving ? Math.abs(x - x0) / 46 : null, blend, flip: x1 < x0 };
}

export const gestureAt = (x: number, dir: 1 | -1, t: number, hgt = 540): V2 => [
  x + dir * 115 + sway(t, 7, 1.4),
  hgt + sway(t, 12, 0.95),
];

/** camera cut list anchored on absolute shot-relative times: [[startTime, from, to?], ...] (first start should be 0) */
export function cutCam(c: Ctx, cuts: [number, Cam, Cam?][]): Cam {
  const shots: Shot[] = cuts.map(([t0, a, b], i) => ({
    d: i === cuts.length - 1 ? 999 : Math.max(0.2, cuts[i + 1][0] - t0),
    a,
    b,
  }));
  return c.cam(shots);
}
