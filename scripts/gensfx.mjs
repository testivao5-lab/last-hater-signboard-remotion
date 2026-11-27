/* Procedural SFX & Ambience Mix for "বোর্ডটা সুন্দর, নামটা কই? (PataGhor Signboard)"
 *
 * Generates public/sfx_mix.wav (22,050 Hz mono 16-bit, 857.26s full film length) with:
 *   - Scene-specific ambient beds (dawn birds & bazaar wake-up, workshop room tone, daytime bazaar,
 *     night courtyard crickets & breeze, bookshop children & pages)
 *   - Synchronized one-shot Foley cues at exact shot boundaries and acting beats:
 *     brush strokes on wood, paint tin lid clink, footsteps, paper unfold/fold, ruler taps,
 *     rickshaw deceleration & bell (SH33), brush handle handoff tap (SH37), board rope hang (SH39).
 *
 * Run: node scripts/gensfx.mjs
 */
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const timelineSrc = readFileSync(resolve('src/data/timeline.ts'), 'utf8');
const totalMatch = timelineSrc.match(/TOTAL_SECONDS\s*=\s*([0-9.]+)/);
const startsMatch = timelineSrc.match(/SCENE_STARTS:\s*number\[\]\s*=\s*(\[[^\]]+\])/);

const TOTAL = totalMatch ? parseFloat(totalMatch[1]) : 857.26;
const SCENE_STARTS = startsMatch ? JSON.parse(startsMatch[1]) : [0];
const SCENE_COUNT = SCENE_STARTS.length;

const SR = 22050;
const N = Math.ceil(TOTAL * SR);
const mix = new Float32Array(N);

let seed = 9876543;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;

function add(tSec, buf, gain = 1) {
  const off = Math.round(tSec * SR);
  for (let i = 0; i < buf.length; i++) {
    const j = off + i;
    if (j >= 0 && j < N) mix[j] += buf[i] * gain;
  }
}

function env(n, a, d, curve = 3) {
  const e = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    if (i < a) e[i] = i / Math.max(1, a);
    else {
      const x = (i - a) / Math.max(1, d);
      e[i] = x >= 1 ? 0 : Math.pow(1 - x, curve);
    }
  }
  return e;
}

function noise(n) {
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = rnd();
  return b;
}

function lpNoise(n, cutoff, tilt = 0) {
  const w = noise(n);
  const out = new Float32Array(n);
  const a = Math.exp((-2 * Math.PI * cutoff) / SR);
  let z = 0;
  for (let i = 0; i < n; i++) {
    z = w[i] * (1 - a) + z * a;
    out[i] = z + (tilt ? (w[i] - z) * tilt : 0);
  }
  return out;
}

/** Morning bird chirp for dawn/morning bazaar scenes */
function birdChirp() {
  const n = Math.round(0.28 * SR);
  const out = new Float32Array(n);
  const e = env(n, Math.round(0.03 * SR), Math.round(0.25 * SR), 2.5);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 2400 + Math.sin(t * 38) * 450 + t * 900;
    out[i] = Math.sin(2 * Math.PI * f * t) * e[i] * 0.45;
  }
  return out;
}

/** Brush stroke on wooden signboard */
function brushStroke(dur = 0.65) {
  const n = Math.round(dur * SR);
  const w = noise(n);
  const out = new Float32Array(n);
  let z = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const hf = w[i] - z;
    z = w[i] * 0.55 + z * 0.45;
    const swell = Math.sin((Math.PI * i) / n);
    out[i] = (hf * 0.7 + z * 0.3) * swell;
  }
  return out;
}

/** Footstep on compacted bazaar earth */
function footstep() {
  const n = Math.round(0.12 * SR);
  const out = new Float32Array(n);
  const e = env(n, 35, n - 35, 4);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const thump = Math.sin(2 * Math.PI * (90 - 130 * t) * t) * Math.exp(-t * 32);
    const scuff = rnd() * Math.exp(-t * 50) * 0.45;
    out[i] = (thump * 0.85 + scuff) * e[i];
  }
  return out;
}

/** Paper unfold / page turn */
function paperRustle(dur = 0.42) {
  const n = Math.round(dur * SR);
  const w = noise(n);
  const out = new Float32Array(n);
  let z = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const hf = w[i] - z;
    z = w[i];
    const flutter = 0.4 + 0.6 * Math.abs(Math.sin(2 * Math.PI * 8.5 * t));
    out[i] = hf * flutter * Math.min(1, t * 28) * Math.max(0, 1 - t / dur);
  }
  return out;
}

/** Wooden tap / ruler / brush handle tap */
function woodTap(f0 = 320) {
  const n = Math.round(0.18 * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] =
      (Math.sin(2 * Math.PI * f0 * t) * 0.7 + Math.sin(2 * Math.PI * f0 * 1.58 * t) * 0.3) *
      Math.exp(-t * 38);
  }
  return out;
}

/** Gentle metallic clink (paint tin lid / rickshaw bell) */
function metalClink(freqs = [2600, 3850], dec = 20) {
  const n = Math.round(0.35 * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let v = 0;
    for (const f of freqs) v += Math.sin(2 * Math.PI * f * t) / freqs.length;
    out[i] = v * Math.exp(-t * dec);
  }
  return out;
}

// 1. Lay down subtle ambient beds per shot
for (let i = 0; i < SCENE_COUNT; i++) {
  const s0 = SCENE_STARTS[i];
  const s1 = i + 1 < SCENE_COUNT ? SCENE_STARTS[i + 1] : TOTAL;
  const dur = Math.max(0.5, s1 - s0);
  const isNight = i === 21 || i === 22; // SH22-SH23
  const isDawn = i <= 4; // SH01-SH05
  const bedBuf = lpNoise(Math.round(dur * SR), isNight ? 420 : 760, isNight ? 0.15 : 0.35);
  add(s0, bedBuf, isNight ? 0.025 : 0.038);

  // Add subtle morning bird chirps in dawn & ending shots
  if (isDawn || i >= 38) {
    for (let bt = s0 + 1.8; bt < s1 - 1.5; bt += 4.6) {
      add(bt, birdChirp(), 0.032);
    }
  }
}

// 2. Synchronized Foley Cues per Shot
const S = (shotNum) => SCENE_STARTS[shotNum - 1] ?? 0;

// SH02: Macro brush stroke on Board V1
add(S(2) + 0.8, brushStroke(1.2), 0.07);
add(S(2) + 2.4, woodTap(280), 0.06);

// SH03: Passerby footsteps stopping
for (let k = 0; k < 5; k++) add(S(3) + 0.4 + k * 0.52, footstep(), 0.075);

// SH06: Paint tin lid & cloth wipe in workshop
add(S(6) + 1.5, metalClink([2200, 3300], 24), 0.07);
add(S(6) + 3.2, brushStroke(0.9), 0.055);

// SH07: Memory brush strokes & tea glass set down
add(S(7) + 1.2, brushStroke(1.1), 0.06);
add(S(7) + 8.5, metalClink([1900, 2850], 18), 0.07);

// SH09 & SH10: Tania footsteps & notebook page open
for (let k = 0; k < 4; k++) add(S(9) + 0.5 + k * 0.55, footstep(), 0.065);
add(S(10) + 1.1, paperRustle(0.45), 0.07);

// SH11: Blank wooden panel placed on worktable
add(S(11) + 1.0, woodTap(185), 0.085);

// SH12 & SH13: Nabil footsteps & layout paper unfold
for (let k = 0; k < 4; k++) add(S(12) + 0.5 + k * 0.52, footstep(), 0.065);
add(S(13) + 0.8, paperRustle(0.5), 0.075);

// SH15: Paper fold & Nabil exiting footsteps
add(S(15) + 4.0, paperRustle(0.4), 0.065);
for (let k = 0; k < 5; k++) add(S(15) + 6.0 + k * 0.55, footstep(), 0.06);

// SH16: Brush strokes on leaf motif
add(S(16) + 1.0, brushStroke(1.3), 0.065);
add(S(16) + 3.0, brushStroke(1.1), 0.06);

// SH17: Schoolchildren footsteps arriving
for (let k = 0; k < 6; k++) add(S(17) + 0.4 + k * 0.45, footstep(), 0.065);

// SH22: Night courtyard brush pickup
add(S(22) + 5.2, woodTap(340), 0.06);

// SH25, SH26, SH27, SH28: Collaboration paper, brush dab, ruler taps, painting strokes
add(S(25) + 1.2, paperRustle(0.45), 0.065);
add(S(26) + 5.0, woodTap(360), 0.065);
add(S(26) + 7.5, brushStroke(0.8), 0.07);
add(S(27) + 1.5, woodTap(410), 0.07);
add(S(27) + 3.2, brushStroke(1.0), 0.06);
for (let k = 0; k < 5; k++) add(S(28) + 1.2 + k * 3.5, brushStroke(1.2), 0.065);

// SH32: Reworking lower line
add(S(32) + 1.2, woodTap(390), 0.065);
add(S(32) + 2.4, brushStroke(1.2), 0.07);

// SH33: Rickshaw bell & customer footsteps stepping down
add(S(33) + 3.8, metalClink([3100, 4650], 14), 0.08);
add(S(33) + 6.4, footstep(), 0.075);
add(S(33) + 7.1, footstep(), 0.07);

// SH35: Children turning book pages
add(S(35) + 2.0, paperRustle(0.38), 0.06);
add(S(35) + 6.5, paperRustle(0.42), 0.06);

// SH37: Brush handle handoff tap
add(S(37) + 3.8, woodTap(350), 0.075);

// SH38: Two signature brush strokes ('অক্ষর: জলাল' & 'নকশা: নাবিল')
add(S(38) + 3.0, brushStroke(1.1), 0.07);
add(S(38) + 9.5, brushStroke(1.1), 0.07);

// SH39: Hanging new wooden board
add(S(39) + 12.0, woodTap(210), 0.085);
add(S(39) + 14.5, woodTap(260), 0.075);

// 3. Encode 16-bit PCM WAV
const pcm = Buffer.alloc(44 + N * 2);
pcm.write('RIFF', 0);
pcm.writeUInt32LE(36 + N * 2, 4);
pcm.write('WAVE', 8);
pcm.write('fmt ', 12);
pcm.writeUInt32LE(16, 16);
pcm.writeUInt16LE(1, 20); // PCM
pcm.writeUInt16LE(1, 22); // Mono
pcm.writeUInt32LE(SR, 24);
pcm.writeUInt32LE(SR * 2, 28);
pcm.writeUInt16LE(2, 32);
pcm.writeUInt16LE(16, 34);
pcm.write('data', 36);
pcm.writeUInt32LE(N * 2, 40);

for (let i = 0; i < N; i++) {
  const s = Math.max(-1, Math.min(1, mix[i]));
  pcm.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
}

const outPath = resolve('public/sfx_mix.wav');
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, pcm);
console.log(`Generated ${outPath} (${(pcm.length / 1024 / 1024).toFixed(2)} MB, ${TOTAL}s @ ${SR}Hz)`);
