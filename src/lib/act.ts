// Acting toolkit — deterministic, frame-pure helpers that turn narration cue times
// into believable performance (Illusion-of-Life Bible §2, §3, §5, §6, §16).
// Every function is a pure function of time so Remotion can render any frame alone.
import { clamp, easeInOut, easeOut, kf, kf2, lerp, smooth, V2 } from './anim';

export { kf, kf2 };

/** 0 → 1 ramp between two times (eased) */
export const ramp = (t: number, t0: number, t1: number, ease: (x: number) => number = easeInOut) =>
  ease(clamp((t - t0) / Math.max(0.001, t1 - t0)));

/** 0 → 1 → 0 bell (attack a, hold h, release r) starting at `at` */
export function bell(t: number, at: number, a = 0.25, h = 0.4, r = 0.45): number {
  if (t < at || t > at + a + h + r) return 0;
  if (t < at + a) return smooth((t - at) / a);
  if (t < at + a + h) return 1;
  return 1 - smooth((t - at - a - h) / r);
}

/** a single nod: anticipation up, down, small overshoot, settle. Returns head tilt offset in degrees */
export function nod(t: number, at: number, amp = 6, dur = 0.7): number {
  const x = (t - at) / dur;
  if (x < 0 || x > 1) return 0;
  // anticipation (-0.15), main down (1), rebound (-0.25), settle 0
  return kf(x, [
    [0, 0],
    [0.12, -0.18 * amp],
    [0.42, amp],
    [0.72, -0.22 * amp],
    [1, 0],
  ]);
}

/** a gentle head shake: returns horizontal look offset (-1..1 scaled by amp) */
export function shake(t: number, at: number, amp = 0.22, dur = 1.0, n = 2): number {
  const x = (t - at) / dur;
  if (x < 0 || x > 1) return 0;
  return Math.sin(x * Math.PI * 2 * n) * amp * Math.sin(x * Math.PI);
}

/** soft sigh: chest/shoulder drop then recover. returns lean offset (deg) */
export function sigh(t: number, at: number, amp = 4, dur = 1.8): number {
  const x = (t - at) / dur;
  if (x < 0 || x > 1) return 0;
  return kf(x, [
    [0, 0],
    [0.25, -amp * 0.35], // inhale, chest lifts
    [0.55, amp], // exhale, shoulders drop
    [1, amp * 0.25],
  ]);
}

/** laugh bounce — small rhythmic up/down of head & torso (deg) */
export function laugh(t: number, at: number, dur = 1.6, amp = 2.4): number {
  const x = (t - at) / dur;
  if (x < 0 || x > 1) return 0;
  return Math.abs(Math.sin(x * Math.PI * 5)) * amp * Math.sin(x * Math.PI);
}

/** gaze helper: convert a scene-space target into look / lookY for an actor at (ax, eyeY) */
export function gaze(ax: number, eyeY: number, tx: number, ty: number, flip = false): { look: number; lookY: number } {
  const dx = tx - ax;
  const dy = ty - eyeY;
  const look = clamp(dx / 420, -1, 1) * (flip ? 1 : 1);
  const lookY = clamp(dy / 360, -1, 1);
  return { look, lookY };
}

/** blend between gaze targets over time: keys = [time, [look, lookY]] */
export const gazeTrack = (t: number, keys: [number, V2][]) => kf2(t, keys, easeInOut);

/** hand path through keyed scene points (arcs via easing) */
export const handTrack = (t: number, keys: [number, V2][], ease: (x: number) => number = easeInOut): V2 =>
  kf2(t, keys, ease);

/** step-wise expression selection: keys [time, expr] — last key ≤ t wins */
export function pick<T>(t: number, keys: [number, T][]): T {
  let v = keys[0][1];
  for (const [k, val] of keys) if (t >= k) v = val;
  return v;
}

/** brush-stroke hand motion around a base point (controlled arcs, lift between strokes) */
export function strokeHand(t: number, base: V2, w = 70, speed = 0.55, seed = 0): V2 {
  const cyc = ((t * speed + seed) % 1 + 1) % 1;
  const draw = cyc < 0.78;
  const u = draw ? cyc / 0.78 : 1 - (cyc - 0.78) / 0.22;
  const arc = Math.sin(u * Math.PI) * 9;
  const lift = draw ? 0 : Math.sin(((cyc - 0.78) / 0.22) * Math.PI) * 16;
  return [base[0] - w / 2 + easeInOut(u) * w, base[1] - arc * 0.4 - lift];
}

/** wiping (cloth) motion */
export function wipeHand(t: number, base: V2, w = 46, period = 1.25): V2 {
  const ph = (t / period) * Math.PI * 2;
  return [base[0] + Math.sin(ph) * w * 0.5, base[1] + Math.cos(ph * 2) * 3];
}

/** pointing gesture: reach out from rest to target and settle with a tiny overshoot */
export function pointTo(t: number, at: number, rest: V2, target: V2, hold = 1.4, back = 0.5): V2 {
  const k =
    t < at
      ? 0
      : t < at + 0.35
        ? easeOut((t - at) / 0.35) * 1.04
        : t < at + 0.5
          ? lerp(1.04, 1, (t - at - 0.35) / 0.15)
          : t < at + 0.5 + hold
            ? 1
            : 1 - easeInOut((t - at - 0.5 - hold) / back);
  const kk = clamp(k, 0, 1.05);
  return [lerp(rest[0], target[0], kk), lerp(rest[1], target[1], kk)];
}

/** Camera move helper: keys [time, [cx, cy, zoom]] eased */
export function camTrack(t: number, keys: [number, [number, number, number]][]): [number, number, number] {
  const xs = kf(t, keys.map(([k, v]) => [k, v[0]] as [number, number]));
  const ys = kf(t, keys.map(([k, v]) => [k, v[1]] as [number, number]));
  const zs = kf(t, keys.map(([k, v]) => [k, v[2]] as [number, number]));
  return [xs, ys, zs];
}

/** handheld micro-drift for realism (very subtle, deterministic) */
export const drift = (t: number, seed = 0, amp = 1) => [
  Math.sin(t * 0.37 + seed) * 3.2 * amp + Math.sin(t * 0.91 + seed * 2) * 1.2 * amp,
  Math.sin(t * 0.29 + seed * 3) * 2.2 * amp,
];

// ───────────────────────── staging helpers ─────────────────────────

const H: Record<string, number> = { J: 0.99, N: 1.01, T: 0.94, P: 1.0, K1: 0.67, K2: 0.63, W: 0.93, V: 0.97, R: 0.96, X1: 0.98, X2: 0.92, X3: 0.95 };

/** world-space eye position of an actor */
export const eyeOf = (id: string, x: number, y = 930, scale = 1, sit = 0): V2 => [x, y + sit - 600 * scale * (H[id] ?? 1)];

/** look / lookY that aim an actor's head at a world-space point */
export function lookAt(id: string, x: number, target: V2, y = 930, scale = 1, sit = 0): { look: number; lookY: number } {
  const [ex, ey] = eyeOf(id, x, y, scale, sit);
  const dx = target[0] - ex;
  const dy = target[1] - ey;
  const look = clamp(dx / 400, -0.85, 0.85);
  const lookY = clamp((Math.atan2(dy, Math.abs(dx) + 60) / (Math.PI / 2)) * 1.6, -0.85, 0.85);
  return { look, lookY };
}

/** blend between two look targets with an eased switch at `at` (dur s) — eyes lead, head follows */
export function lookSwitch(
  t: number,
  keys: [number, { look: number; lookY: number }][],
  dur = 0.35,
): { look: number; lookY: number } {
  let cur = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [k, v] = keys[i];
    if (t < k) break;
    const p = easeInOut(clamp((t - k) / dur));
    cur = { look: lerp(cur.look, v.look, p), lookY: lerp(cur.lookY, v.lookY, p) };
  }
  return cur;
}

/** multi-segment walk with planted feet: keys = [time, x]; consecutive keys with equal x = standing */
export function walkKeys(
  t: number,
  keys: [number, number][],
  stride = 46,
  scale = 1,
): { x: number; walk: number | null; walkBlend: number; flip: boolean | undefined; moving: boolean } {
  let dist = 0;
  let x = keys[0][1];
  let flip: boolean | undefined;
  let walk: number | null = null;
  let blend = 0;
  for (let i = 1; i < keys.length; i++) {
    const [ta, xa] = keys[i - 1];
    const [tb, xb] = keys[i];
    const len = Math.abs(xb - xa);
    if (t <= ta) break;
    if (len > 0.5) flip = xb < xa;
    if (t >= tb) {
      dist += len;
      x = xb;
      continue;
    }
    const p = clamp((t - ta) / Math.max(0.01, tb - ta));
    // ease in/out on position but keep cadence: accelerate over first .4 s, decelerate last .5 s
    const pe = easeInOut(p);
    x = lerp(xa, xb, pe);
    if (len > 0.5) {
      dist += len * pe;
      walk = dist / (stride * scale);
      blend = Math.min(smooth((t - ta) / 0.35), smooth((tb - t) / 0.45));
    }
    break;
  }
  return { x, walk, walkBlend: blend, flip, moving: walk !== null };
}

/** sum of several nods at given times */
export const nods = (t: number, times: number[], amp = 5, dur = 0.7) => times.reduce((s, at) => s + nod(t, at, amp, dur), 0);

/** subtle living micro-motion for non-speaking characters (head drift, thought shifts) */
export function alive(t: number, seed = 0, amt = 1): { tilt: number; lean: number; look: number; lookY: number } {
  const s = seed * 1.37;
  return {
    tilt: (Math.sin(t * 0.43 + s) * 1.6 + Math.sin(t * 1.07 + s * 2) * 0.6) * amt,
    lean: (Math.sin(t * 0.31 + s * 3) * 0.9) * amt,
    look: (Math.sin(t * 0.53 + s) * 0.05 + Math.sin(t * 1.9 + s * 5) * 0.015) * amt,
    lookY: Math.sin(t * 0.47 + s * 4) * 0.035 * amt,
  };
}

/** combine an actor spec with alive() offsets */
export function live<T extends { tilt?: number; lean?: number; look?: number; lookY?: number }>(a: T, t: number, seed = 0, amt = 1): T {
  const l = alive(t, seed, amt);
  return {
    ...a,
    tilt: (a.tilt ?? 0) + l.tilt,
    lean: (a.lean ?? 0) + l.lean,
    look: clamp((a.look ?? 0) + l.look, -1, 1),
    lookY: clamp((a.lookY ?? 0) + l.lookY, -1, 1),
  };
}

/** reaction "take": quick small recoil then settle (returns lean deg) */
export function take(t: number, at: number, amp = -4, dur = 0.9): number {
  const x = (t - at) / dur;
  if (x < 0) return 0;
  if (x > 1) return amp * 0.35;
  return kf(x, [
    [0, 0],
    [0.12, amp * 0.25],
    [0.3, amp],
    [1, amp * 0.35],
  ]);
}

/** arm/hand keyframes where `null` = the actor's rest pose. Returns null (idle arm) when resting. */
export function arm(t: number, rest: V2, keys: [number, V2 | null][], ease: (x: number) => number = easeInOut): V2 | null {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i];
    if (t <= t1) {
      const [t0, v0] = keys[i - 1];
      if (!v0 && !v1) return null;
      const a = v0 ?? rest;
      const b = v1 ?? rest;
      const p = ease(clamp((t - t0) / Math.max(0.001, t1 - t0)));
      return [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];
    }
  }
  return keys[keys.length - 1][1];
}

/** idle-hand world position (front / rear) of an actor, used as `rest` for arm() */
export function restHand(id: string, x: number, flip = false, rear = false, y = 930, scale = 1): V2 {
  const s = scale * (H[id] ?? 1);
  const dir = (flip ? -1 : 1) * (rear ? -1 : 1);
  return [x + dir * 70 * s, y - 225 * s];
}

/** silent "implied dialogue" mouth flap for characters shown talking under narration */
export function murmur(t: number, on: number, seed = 0): number | undefined {
  if (on <= 0.01) return undefined;
  const v = Math.max(0, Math.sin(t * 13.1 + seed) * 0.5 + Math.sin(t * 7.3 + seed * 2) * 0.35 + 0.1);
  return clamp(v * 0.55 * on, 0, 0.6);
}

/** 0..1 window: 1 while t in [a,b] with soft edges */
export const win = (t: number, a: number, b: number, edge = 0.25) =>
  clamp(Math.min((t - a) / edge + 0.5, (b - t) / edge + 0.5), 0, 1);

/** expression timeline with soft cross-fades: keys [time, expr]; returns {expr, expr2, exprK} */
export function ex<E extends string>(t: number, keys: [number, E][], dur = 0.45): { expr: E; expr2: E; exprK: number } {
  let i = 0;
  for (let k = 0; k < keys.length; k++) if (t >= keys[k][0]) i = k;
  const cur = keys[i][1];
  if (i === 0) return { expr: cur, expr2: cur, exprK: 0 };
  const prev = keys[i - 1][1];
  const k = smooth(clamp((t - keys[i][0]) / dur));
  return k >= 1 ? { expr: cur, expr2: cur, exprK: 0 } : { expr: prev, expr2: cur, exprK: k };
}
