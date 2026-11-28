import React from "react";
import { ActorSpec, CHARS } from "../art/Person";
import { Pal } from "../art/palette";
import { clamp, easeInOut, sway, V2 } from "../lib/anim";
import { segEnd, segStart, sceneStart } from "../lib/story";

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
    const dur =
      last && s.d >= 90 && totalDur !== undefined
        ? Math.max(0.2, totalDur - t0)
        : s.d;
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
  a.x +
  (a.flip ? -1 : 1) *
    Math.sin(((a.lean ?? 0) * Math.PI) / 180) *
    314 *
    (a.scale ?? 1) *
    (CHARS[a.id]?.height ?? 1);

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
    .filter(
      (a) => (a.op ?? 1) > 0.5 && (a.walk == null || (a.walkBlend ?? 1) < 0.3),
    )
    .map((a) => {
      const r = 96 * (a.scale ?? 1) * (CHARS[a.id]?.height ?? 1) + 10 / z;
      const hx = headX(a);
      const bw = 125 * (a.scale ?? 1) * (CHARS[a.id]?.height ?? 1);
      // hands that reach out (pointing, offering) widen the silhouette
      const hxs = [a.hf, a.hr]
        .filter((h): h is [number, number] => !!h)
        .map((h) => h[0]);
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
        const strip =
          Math.max(0, Math.min(h.br, vr) - Math.max(h.bl, vl)) / (h.br - h.bl);
        if (strip > 0.005 && strip < 0.6) b += 0.15 + strip * 1.5;
      }
    }
    return b + Math.abs(sh) / half;
  };
  const lim = half * 0.32;
  const cands = [0];
  for (const h of heads) {
    const m = 6 / z;
    cands.push(
      h.l - (cx - half) - m,
      h.r - (cx - half) + m,
      h.r - (cx + half) + m,
      h.l - (cx + half) - m,
    );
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
  if (
    seg &&
    Math.abs(seg.a[0] - seg.b[0]) + Math.abs(seg.a[2] - seg.b[2]) * 400 > 1
  ) {
    sh = lerpN(
      sideShift(zed(seg.a), actors),
      sideShift(zed(seg.b), actors),
      seg.p,
    );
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
  bg: "workshop" | "bazaar" | "bookshop" | "courtyard";
  pal: Pal;
  cam: Cam;
  actors: ActorSpec[];
  bgFront?: React.ReactNode;
  props?: React.ReactNode;
  front?: React.ReactNode;
  /** depth layer: drawn between back actors standing farther than midY and those nearer */
  mid?: React.ReactNode;
  midY?: number;
  /** wall signs / boards in world space that heads must keep clear of (default: per set) */
  signBoxes?: Box[];
  shopDX?: number;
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
/** board V1/V2 at s 0.92 on the mount covers this world box */
export const SIGN_BOX = { x0: 907, x1: 1293, y0: 157, y1: 319 };
/** Per-sequence staging offset of the bookshop facade (building + board + ladder) along the street.
 *  Set by a bazaar shot at its top (shopAt(dx)); everything that references the board reads it. */
export const SHOP = { dx: 0 };
export const shopAt = (dx: number) => {
  SHOP.dx = dx;
  return dx;
};
export const sg = (): V2 => [1100 + SHOP.dx, 245];
export const mountX = () => SIGN_MOUNT_POS[0] + SHOP.dx;
export const signBox = () => ({
  x0: SIGN_BOX.x0 + SHOP.dx,
  x1: SIGN_BOX.x1 + SHOP.dx,
  y0: SIGN_BOX.y0,
  y1: SIGN_BOX.y1,
});
/** workshop wall shelf (raised clear of standing heads) and the little 'জলাল আর্ট' plaque on its own nail */
export const SHELF_POS: V2 = [1420, 168];
export const PLAQUE_POS: V2 = [1790, 318];
export const SHELF_BOX = {
  x0: 1180,
  x1: 1660,
  y0: SHELF_POS[1] - 46,
  y1: SHELF_POS[1] + 22,
};
export const PLAQUE_BOX = {
  x0: PLAQUE_POS[0] - 68,
  x1: PLAQUE_POS[0] + 68,
  y0: PLAQUE_POS[1],
  y1: PLAQUE_POS[1] + 56,
};
export type Box = { x0: number; x1: number; y0: number; y1: number };

/* ---------------- PERSPECTIVE (one ground plane per set) ----------------
 * Every set is a flat ground plane seen by a level camera. A figure whose feet touch the ground at
 * world-y = y appears with scale  s(y) = (y - H) / (FLOOR - H)  (s = 1 on the acting line y = 930),
 * where H is the horizon line of the set. H is derived from the set's own architecture: the shop /
 * workshop doorways (≈ 2 m) must be ≈ 1.2× the height of an adult standing at that wall.
 *   bazaar   : door 302 px at the facade base y 665  → adult there ≈ 0.376 → H = 505
 *   workshop : door 610 px at the back wall  y 745  → adult there ≈ 0.726 → H = 255
 *   bookshop : door 600 px at the back wall  y 735  → adult there ≈ 0.72  → H = 233
 *   courtyard: house wall base y 680, wall 390 px ≈ 2.8 m → adult there ≈ 0.33 → H = 557
 */
export const HORIZON = {
  bazaar: 505,
  workshop: 255,
  bookshop: 233,
  courtyard: 557,
} as const;
export const pz = (y: number, set: keyof typeof HORIZON = "bazaar") => {
  const H = HORIZON[set];
  return Math.max(0.2, (y - H) / (FLOOR - H));
};
/** ground line right in front of the bazaar shop facade (where a ladder stands) */
export const FACADE_Y = 668;
/** ladder leaning on the bookshop wall left of the door, under the board's left edge */
export const LADDER = { footX: 868, topX: 898, topY: 300, rung: 34 };
/** world-y of the n-th ladder rung (n = 1 is the lowest) */
export const rungY = (n: number) => FACADE_Y - 12 - n * LADDER.rung;
/** spec for a figure standing at the facade depth (optionally on rung n of the ladder) */
export function atFacade(a: ActorSpec, rung = 0): ActorSpec {
  const s = pz(FACADE_Y);
  return {
    ...a,
    y: rung > 0 ? rungY(rung) : FACADE_Y,
    scale: s,
    noShadow: rung > 0 ? true : a.noShadow,
    z: "back",
  };
}

/** Jalal Chacha painting letters on the worktable with controlled arcs */
export function jalalPaint(
  t0: number,
  o: Partial<ActorSpec> = {},
  stop = false,
  paintColor = "#ffe054",
): ActorSpec {
  const t = Math.max(0, t0);
  const cyc = (t * 0.28) % 1;
  const along = cyc < 0.84 ? cyc / 0.84 : 1 - (cyc - 0.84) / 0.16;
  const sx = stop ? 0 : -45 + along * 96 + Math.sin(t * 7.5) * 4;
  const sy = stop ? 0 : Math.sin(t * 11.2) * 3.5;
  return {
    id: "J",
    x: 1380,
    flip: true,
    expr: "neutral",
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
    ? Math.min(
        easeInOut(clamp((t - ts) / 0.35)),
        easeInOut(clamp((te - t) / 0.45)),
      )
    : 0;
  return {
    x,
    walk: moving ? Math.abs(x - x0) / 46 : null,
    blend,
    flip: x1 < x0,
  };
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

/** Walk along the ground plane: keys [time, x, y]. Scale follows perspective pz(y). */
export function walkPath(
  t: number,
  keys: [number, number, number][],
  set: keyof typeof HORIZON = "bazaar",
  stride = 46,
): {
  x: number;
  y: number;
  scale: number;
  walk: number | null;
  walkBlend: number;
  flip: boolean | undefined;
  moving: boolean;
} {
  let x = keys[0][1];
  let y = keys[0][2];
  let dist = 0;
  let flip: boolean | undefined;
  let walk: number | null = null;
  let blend = 0;
  for (let i = 1; i < keys.length; i++) {
    const [ta, xa, ya] = keys[i - 1];
    const [tb, xb, yb] = keys[i];
    if (t <= ta) break;
    const sAvg = (pz(ya, set) + pz(yb, set)) / 2;
    const len = Math.hypot(xb - xa, (yb - ya) * 2.2) / sAvg;
    if (Math.abs(xb - xa) > 0.5) flip = xb < xa;
    if (t >= tb) {
      dist += len;
      x = xb;
      y = yb;
      continue;
    }
    const p = clamp((t - ta) / Math.max(0.01, tb - ta));
    const pe = easeInOut(p);
    x = xa + (xb - xa) * pe;
    y = ya + (yb - ya) * pe;
    if (len > 0.5) {
      dist += len * pe;
      walk = dist / stride;
      blend = Math.min(clamp((t - ta) / 0.35), clamp((tb - t) / 0.45));
      blend = blend * blend * (3 - 2 * blend);
    }
    break;
  }
  return {
    x,
    y,
    scale: pz(y, set),
    walk,
    walkBlend: blend,
    flip,
    moving: walk !== null,
  };
}

/** x of the ladder centre line at world height y */
export const ladderX = (y: number, side: "L" | "R" = "L") => {
  const fx = side === "L" ? LADDER.footX : 2 * SIGN_MOUNT_POS[0] - LADDER.footX;
  const tx = side === "L" ? LADDER.topX : 2 * SIGN_MOUNT_POS[0] - LADDER.topX;
  return fx + SHOP.dx + ((tx - fx) * (FACADE_Y - y)) / (FACADE_Y - LADDER.topY);
};

/** climbing the ladder: keys [time, rung] (0 = ground at its foot). Returns a facade-depth pose. */
export function ladderPose(
  t: number,
  keys: [number, number][],
  side: "L" | "R" = "L",
): {
  x: number;
  y: number;
  scale: number;
  walk: number | null;
  walkBlend: number;
  noShadow: boolean;
  rung: number;
} {
  let r = keys[0][1];
  let moving = false;
  let ph = 0;
  for (let i = 1; i < keys.length; i++) {
    const [ta, ra] = keys[i - 1];
    const [tb, rb] = keys[i];
    if (t <= ta) break;
    if (t >= tb) {
      r = rb;
      continue;
    }
    const p = clamp((t - ta) / Math.max(0.01, tb - ta));
    r = ra + (rb - ra) * p;
    moving = Math.abs(rb - ra) > 0.01;
    ph = Math.abs(rb - ra) * p;
    break;
  }
  const y =
    r > 0
      ? FACADE_Y -
        (12 + LADDER.rung) * Math.min(1, r) -
        LADDER.rung * Math.max(0, r - 1)
      : FACADE_Y;
  return {
    x: ladderX(y, side),
    y,
    scale: pz(FACADE_Y),
    walk: moving ? ph * Math.PI : null,
    walkBlend: moving ? 0.45 : 0,
    noShadow: r > 0.15,
    rung: r,
  };
}
