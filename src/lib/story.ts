import { ENVELOPE, SEGMENTS, SCENE_STARTS as TIMELINE_STARTS, TOTAL_SECONDS } from '../data/timeline';

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const DURATION_FRAMES = ENVELOPE.length; // 25,718 frames @ 30fps (857.26s)

export const SCENE_STARTS: number[] = TIMELINE_STARTS;
export const SCENE_COUNT = SCENE_STARTS.length; // 40 shots (SH01..SH40)
export const TOTAL_SEC = TOTAL_SECONDS;

export const sceneStart = (i: number) => SCENE_STARTS[i] ?? 0;
export const sceneEnd = (i: number) =>
  i + 1 < SCENE_STARTS.length ? SCENE_STARTS[i + 1] : TOTAL_SEC;
export const sceneDur = (i: number) => sceneEnd(i) - sceneStart(i);

/** global time (sec) where k-th segment of script `line` starts */
export function segStart(line: number, k = 0) {
  const s = SEGMENTS.filter((x) => x.line === line);
  if (s.length === 0) return 0;
  const idx = Math.max(0, Math.min(s.length - 1, k));
  return s[idx].t0;
}

/** global time (sec) where k-th segment of script `line` ends (k = -1 → last segment) */
export function segEnd(line: number, k = -1) {
  const s = SEGMENTS.filter((x) => x.line === line);
  if (s.length === 0) return 0;
  const idx = k < 0 ? s.length - 1 : Math.min(s.length - 1, k);
  return s[idx].t1;
}

/** true when speaker `sp` has an active quoted dialogue segment (only quoted speakers move their mouth) */
export function isTalking(sp: string, g: number) {
  return SEGMENTS.some((s) => s.sp === sp && g >= s.t0 - 0.08 && g <= s.t1 + 0.08);
}

/** active subtitle segment at global time g */
export function activeSubtitle(g: number) {
  return SEGMENTS.find((s) => g >= s.t0 - 0.1 && g <= s.t1 + 0.25) ?? null;
}
