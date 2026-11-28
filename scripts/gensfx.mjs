/* Procedural SFX & ambience for "বোর্ডটা সুন্দর, নামটা কই?" — v2 (quiet, cue-synced)
 *
 * Reads src/data/sfx.json (generated together with the narration alignment, see tools/build_timeline.py)
 *   beds:   [{ t0, t1, type }]           continuous, VERY low ambience per location
 *   events: [{ t, type, gain? , n? }]    one-shot Foley placed on the exact visible action time
 *
 * Mixing rules (user request: SFX must be very, very soft so it never gets annoying):
 *   - ambience beds sit around −50 dBFS RMS, Foley peaks around −32…−36 dBFS
 *   - everything is additionally ducked ~6 dB while the narrator is speaking
 *   - no broadband hiss: beds are band-limited textures with slow random swells
 *
 * Output: public/sfx_mix.wav (22,050 Hz mono 16-bit), same length as narration.wav
 * Run:    node scripts/gensfx.mjs
 */
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const cfg = JSON.parse(readFileSync(resolve('src/data/sfx.json'), 'utf8'));
const TOTAL = cfg.total;
const SR = 22050;
const N = Math.ceil(TOTAL * SR);
const mix = new Float32Array(N);

/* ---------- deterministic noise ---------- */
let seed = 1234567;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
const dB = (d) => Math.pow(10, d / 20);

function add(tSec, buf, gain = 1) {
  const off = Math.round(tSec * SR);
  for (let i = 0; i < buf.length; i++) {
    const j = off + i;
    if (j >= 0 && j < N) mix[j] += buf[i] * gain;
  }
}
function normPeak(buf) {
  let m = 1e-9;
  for (let i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i]));
  for (let i = 0; i < buf.length; i++) buf[i] /= m;
  return buf;
}
function onePoleLP(buf, fc) {
  const a = Math.exp((-2 * Math.PI * fc) / SR);
  let z = 0;
  for (let i = 0; i < buf.length; i++) buf[i] = z = buf[i] * (1 - a) + z * a;
  return buf;
}
function onePoleHP(buf, fc) {
  const a = Math.exp((-2 * Math.PI * fc) / SR);
  let z = 0;
  for (let i = 0; i < buf.length; i++) {
    z = buf[i] * (1 - a) + z * a;
    buf[i] = buf[i] - z;
  }
  return buf;
}
const noise = (n) => {
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = rnd();
  return b;
};

/* ---------- one-shots ---------- */
function footstep(soft = 1) {
  const n = Math.round(0.16 * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const thump = Math.sin(2 * Math.PI * (110 - 160 * t) * t) * Math.exp(-t * 38);
    const grit = rnd() * Math.exp(-t * 60) * 0.35 * soft;
    out[i] = thump * 0.8 + grit;
  }
  return normPeak(onePoleLP(out, 2600));
}
function brushStroke(dur = 0.6) {
  const n = Math.round(dur * SR);
  const out = onePoleHP(onePoleLP(noise(n), 5200), 900);
  for (let i = 0; i < n; i++) {
    const x = i / n;
    out[i] *= Math.sin(Math.PI * x) ** 1.4 * (0.7 + 0.3 * Math.sin(x * 40));
  }
  return normPeak(out);
}
function paper(dur = 0.45) {
  const n = Math.round(dur * SR);
  const out = onePoleHP(noise(n), 1400);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const fl = 0.35 + 0.65 * Math.abs(Math.sin(2 * Math.PI * 9 * t + Math.sin(t * 23)));
    out[i] *= fl * Math.min(1, t * 30) * Math.max(0, 1 - t / dur);
  }
  return normPeak(onePoleLP(out, 6500));
}
function woodTap(f0 = 300) {
  const n = Math.round(0.2 * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = (Math.sin(2 * Math.PI * f0 * t) * 0.7 + Math.sin(2 * Math.PI * f0 * 2.3 * t) * 0.3) * Math.exp(-t * 42) + rnd() * Math.exp(-t * 300) * 0.3;
  }
  return normPeak(out);
}
function clink(freqs = [2400, 3600], dec = 22) {
  const n = Math.round(0.45 * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let v = 0;
    for (const f of freqs) v += Math.sin(2 * Math.PI * f * t);
    out[i] = (v / freqs.length) * Math.exp(-t * dec);
  }
  return normPeak(out);
}
function bell() {
  // two-strike cycle-rickshaw bell (soft)
  const a = clink([2950, 4400, 5900], 9);
  const n = a.length + Math.round(0.16 * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < a.length; i++) {
    out[i] += a[i];
    out[i + Math.round(0.16 * SR)] += a[i] * 0.8;
  }
  return normPeak(out);
}
function creak(dur = 0.5, f = 180) {
  const n = Math.round(dur * SR);
  const out = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (f + Math.sin(t * 17) * 40)) / SR;
    const pulse = Math.pow(Math.max(0, Math.sin(ph)), 8);
    out[i] = pulse * Math.sin((Math.PI * i) / n);
  }
  return normPeak(onePoleLP(out, 2000));
}
function chirp() {
  const n = Math.round(0.22 * SR);
  const out = new Float32Array(n);
  const f0 = 2600 + rnd() * 700;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = f0 + Math.sin(t * 60) * 380 + t * 1400;
    out[i] = Math.sin(2 * Math.PI * f * t) * Math.sin((Math.PI * i) / n) ** 2;
  }
  return out;
}
function cricket() {
  const n = Math.round(0.5 * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const gate = Math.max(0, Math.sin(2 * Math.PI * 28 * t)) ** 4 * (t < 0.36 ? 1 : 0);
    out[i] = Math.sin(2 * Math.PI * 4300 * t) * gate;
  }
  return out;
}
function shutter() {
  const a = woodTap(1800);
  const b = woodTap(1400);
  const n = a.length + 1800;
  const out = new Float32Array(n);
  for (let i = 0; i < a.length; i++) {
    out[i] += a[i] * 0.7;
    out[i + 1800] += b[i];
  }
  return normPeak(onePoleHP(out, 800));
}
function thud(f = 120) {
  const n = Math.round(0.3 * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = Math.sin(2 * Math.PI * (f - 60 * t) * t) * Math.exp(-t * 18) + rnd() * Math.exp(-t * 90) * 0.2;
  }
  return normPeak(out);
}
function wheels(dur = 3) {
  // rolling rickshaw: low rumble + chain ticks, decelerating
  const n = Math.round(dur * SR);
  const out = onePoleLP(noise(n), 300);
  for (let i = 0; i < n; i++) {
    const x = i / n;
    const rate = 14 * (1 - x * 0.85);
    const tick = Math.pow(Math.max(0, Math.sin(2 * Math.PI * rate * (i / SR))), 30) * 0.5;
    out[i] = (out[i] * 2 + tick) * Math.min(1, x * 6) * (1 - x * 0.5);
  }
  return normPeak(out);
}
function sigh() {
  const n = Math.round(0.9 * SR);
  const out = onePoleLP(onePoleHP(noise(n), 300), 1600);
  for (let i = 0; i < n; i++) {
    const x = i / n;
    out[i] *= Math.sin(Math.PI * Math.min(1, x * 1.6)) * (1 - x) * 1.2;
  }
  return normPeak(out);
}

/* ---------- ambience beds (band-limited, slowly breathing) ---------- */
function bed(t0, t1, type) {
  const n = Math.round((t1 - t0) * SR);
  if (n <= 0) return;
  const buf = new Float32Array(n);
  const swell = (i, sp) => 0.75 + 0.25 * Math.sin((i / SR) * sp + t0);
  if (type === 'market' || type === 'dawn' || type === 'workshop') {
    // distant murmur: low-mid band noise with syllabic amplitude motion
    const m = onePoleHP(onePoleLP(noise(n), 700), 160);
    for (let i = 0; i < n; i++) {
      const tt = i / SR;
      const syll = 0.6 + 0.4 * Math.abs(Math.sin(tt * 5.3 + Math.sin(tt * 1.7) * 2));
      buf[i] = m[i] * syll * swell(i, 0.21) * (type === 'workshop' ? 0.55 : type === 'dawn' ? 0.45 : 1);
    }
  }
  if (type === 'night') {
    const w = onePoleLP(noise(n), 260);
    for (let i = 0; i < n; i++) buf[i] = w[i] * 0.8 * swell(i, 0.13);
  }
  if (type === 'bookshop') {
    const w = onePoleHP(onePoleLP(noise(n), 900), 220);
    for (let i = 0; i < n; i++) {
      const tt = i / SR;
      buf[i] = w[i] * (0.5 + 0.5 * Math.abs(Math.sin(tt * 3.1 + Math.sin(tt * 0.7) * 3))) * 0.7;
    }
  }
  // normalise bed to unit RMS then apply level
  let s = 0;
  for (let i = 0; i < n; i++) s += buf[i] * buf[i];
  const rms = Math.sqrt(s / n) || 1;
  const level = dB(type === 'night' ? -54 : -51);
  const fade = Math.round(0.6 * SR);
  for (let i = 0; i < n; i++) {
    const f = Math.min(1, i / fade, (n - i) / fade);
    buf[i] = (buf[i] / rms) * level * f;
  }
  add(t0, buf, 1);
  // sparse textured details
  if (type === 'dawn' || type === 'market') {
    for (let tt = t0 + 1.3; tt < t1 - 0.5; tt += (type === 'dawn' ? 2.6 : 5.5) + Math.abs(rnd()) * 3) {
      add(tt, chirp(), dB(-46));
      if (rnd() > 0.2) add(tt + 0.18, chirp(), dB(-49));
    }
  }
  if (type === 'night') {
    for (let tt = t0 + 0.4; tt < t1 - 0.6; tt += 0.9 + Math.abs(rnd()) * 0.8) add(tt, cricket(), dB(-50));
  }
}

for (const b of cfg.beds) bed(b.t0, b.t1, b.type);

/* ---------- events ---------- */
const LIB = {
  step: () => footstep(),
  steps: null,
  brush: () => brushStroke(0.55 + Math.abs(rnd()) * 0.3),
  paper: () => paper(0.4 + Math.abs(rnd()) * 0.2),
  page: () => paper(0.3),
  tap: () => woodTap(300 + rnd() * 60),
  board: () => woodTap(170),
  lid: () => clink([2200, 3300], 26),
  glass: () => clink([1900, 2850], 20),
  bell: () => bell(),
  creak: () => creak(0.5),
  rope: () => creak(0.7, 120),
  thud: () => thud(),
  wheels: () => wheels(3.2),
  shutter: () => shutter(),
  sigh: () => sigh(),
  chalk: () => brushStroke(0.25),
};
const BASE = {
  step: -38, brush: -38, paper: -37, page: -39, tap: -37, board: -35, lid: -39, glass: -39, bell: -36,
  creak: -40, rope: -40, thud: -36, wheels: -38, shutter: -38, sigh: -40, chalk: -40,
};
for (const e of cfg.events) {
  if (e.type === 'steps') {
    const n = e.n ?? 4;
    const gap = e.gap ?? 0.52;
    for (let k = 0; k < n; k++) add(e.t + k * gap, footstep(), dB((BASE.step + (e.gain ?? 0)) - (k % 2) * 1.5));
    continue;
  }
  const f = LIB[e.type];
  if (!f) continue;
  add(e.t, f(), dB((BASE[e.type] ?? -38) + (e.gain ?? 0)));
}

/* ---------- duck under narration ---------- */
function readNarrationEnv() {
  try {
    const b = readFileSync(resolve('public/narration.wav'));
    let p = 12;
    let sr = 24000, ch = 1, bits = 16, dataOff = 0, dataLen = 0;
    while (p < b.length - 8) {
      const id = b.toString('ascii', p, p + 4);
      const len = b.readUInt32LE(p + 4);
      if (id === 'fmt ') {
        ch = b.readUInt16LE(p + 10);
        sr = b.readUInt32LE(p + 12);
        bits = b.readUInt16LE(p + 22);
      }
      if (id === 'data') {
        dataOff = p + 8;
        dataLen = len;
        break;
      }
      p += 8 + len + (len % 2);
    }
    if (bits !== 16) return null;
    const hop = Math.round(sr * 0.02);
    const frames = Math.floor(dataLen / (2 * ch) / hop);
    const env = new Float32Array(frames);
    for (let f = 0; f < frames; f++) {
      let s = 0;
      for (let k = 0; k < hop; k++) {
        const v = b.readInt16LE(dataOff + ((f * hop + k) * ch) * 2) / 32768;
        s += v * v;
      }
      env[f] = Math.sqrt(s / hop);
    }
    return { env, hopSec: 0.02 };
  } catch {
    return null;
  }
}
const ne = readNarrationEnv();
if (ne) {
  // smoothed speech gate → gain 1 (silence) … 0.5 (speech)
  let g = 1;
  const att = Math.exp(-1 / (0.05 * SR));
  const rel = Math.exp(-1 / (0.35 * SR));
  for (let i = 0; i < N; i++) {
    const fi = Math.min(ne.env.length - 1, Math.floor(i / SR / ne.hopSec));
    const target = ne.env[fi] > 0.02 ? 0.5 : 1;
    g = target < g ? target + (g - target) * att : target + (g - target) * rel;
    mix[i] *= g;
  }
}

/* ---------- master: −4.5 dB trim + gentle high-cut (~5.5 kHz) so nothing is sharp/annoying ---------- */
{
  const trim = dB(-4.5);
  const a = Math.exp((-2 * Math.PI * 5500) / SR);
  let z = 0;
  for (let i = 0; i < N; i++) {
    z = (1 - a) * mix[i] + a * z;
    mix[i] = z * trim;
  }
}

/* ---------- safety limiter (never louder than −28 dBFS) ---------- */
const ceil = dB(-28);
for (let i = 0; i < N; i++) {
  const v = mix[i];
  if (Math.abs(v) > ceil) mix[i] = Math.sign(v) * (ceil + (Math.abs(v) - ceil) * 0.1);
}

/* ---------- write WAV ---------- */
const pcm = Buffer.alloc(44 + N * 2);
pcm.write('RIFF', 0);
pcm.writeUInt32LE(36 + N * 2, 4);
pcm.write('WAVE', 8);
pcm.write('fmt ', 12);
pcm.writeUInt32LE(16, 16);
pcm.writeUInt16LE(1, 20);
pcm.writeUInt16LE(1, 22);
pcm.writeUInt32LE(SR, 24);
pcm.writeUInt32LE(SR * 2, 28);
pcm.writeUInt16LE(2, 32);
pcm.writeUInt16LE(16, 34);
pcm.write('data', 36);
pcm.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mix[i])) * 32767), 44 + i * 2);
const outPath = resolve('public/sfx_mix.wav');
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, pcm);
let peak = 0, ss = 0;
for (let i = 0; i < N; i++) { peak = Math.max(peak, Math.abs(mix[i])); ss += mix[i] * mix[i]; }
console.log(`Generated ${outPath}: ${TOTAL}s, ${cfg.events.length} events, peak ${(20 * Math.log10(peak + 1e-9)).toFixed(1)} dBFS, rms ${(10 * Math.log10(ss / N + 1e-12)).toFixed(1)} dBFS`);
