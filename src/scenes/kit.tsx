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
      return [
        s.a[0] + (b[0] - s.a[0]) * p,
        s.a[1] + (b[1] - s.a[1]) * p,
        s.a[2] + (b[2] - s.a[2]) * p,
      ];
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
    const headTop = (a.y ?? 930) + (a.sit ?? 0) - 686 * s;
    const eyesOut = headTop + 125 * s;
    const inView = clamp((half - 30 - Math.abs(a.x - cx)) / 120);
    const solid = clamp(((a.op ?? 1) - 0.2) / 0.5);
    const notMacro = clamp((eyesOut - topY) / 40);
    const need = Math.max(0, topY - (headTop - 14));
    shift = Math.max(shift, need * inView * solid * notMacro);
  }
  return [cx, cy - shift, z];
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
