import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SEGMENTS } from "./data/timeline";
import { FPS } from "./lib/story";

/**
 * Short-form style subtitles: plain white Bengali text at the bottom (stroke + soft shadow),
 * shown in short chunks (≤ 6 words / ~34 chars), and the word being spoken gets a warm
 * yellow tint, a soft glow and a slight pop. Word timing = segment span split by word length
 * (graphemes) — the narration segments are ASR-aligned, so the highlight tracks the voice.
 */

type Word = { w: string; t0: number; t1: number };
type Chunk = { words: Word[]; t0: number; t1: number; seg: number };

const MAX_WORDS = 6;
const MAX_CHARS = 34;

const graphemes = (s: string) => {
  // count visible clusters roughly: drop combining marks / virama / zero-width so long conjuncts don't over-weigh
  return (
    s.replace(/[\u09BC\u09BE-\u09CD\u09D7\u0981-\u0983\u200C\u200D]/g, "")
      .length || 1
  );
};

function buildChunks(): Chunk[] {
  const out: Chunk[] = [];
  SEGMENTS.forEach((s, si) => {
    const raw = s.text.split(/\s+/).filter(Boolean);
    if (raw.length === 0) return;
    // weight: grapheme length + a small pause after punctuation
    const wts = raw.map(
      (w) => graphemes(w) + 1.2 + (/[,;:।?!—]$/.test(w) ? 1.6 : 0),
    );
    const total = wts.reduce((a, b) => a + b, 0);
    const span = Math.max(0.2, s.t1 - s.t0);
    let acc = 0;
    const words: Word[] = raw.map((w, i) => {
      const a = s.t0 + (acc / total) * span;
      acc += wts[i];
      const b = s.t0 + (acc / total) * span;
      return { w, t0: a, t1: b };
    });
    // chunking: balanced split so the last chunk is not a lonely word
    const nChunks = Math.max(
      Math.ceil(words.length / MAX_WORDS),
      Math.ceil(s.text.length / MAX_CHARS),
    );
    const per = Math.ceil(words.length / nChunks);
    for (let i = 0; i < words.length; i += per) {
      const ws = words.slice(i, i + per);
      out.push({ words: ws, t0: ws[0].t0, t1: ws[ws.length - 1].t1, seg: si });
    }
  });
  return out;
}

const CHUNKS = buildChunks();

const ease = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return 1 - Math.pow(1 - c, 3);
};

function chunkAt(g: number): { c: Chunk; next: Chunk | null } | null {
  // last chunk that has started (with a small lead) and has not expired
  let lo = 0;
  let hi = CHUNKS.length - 1;
  let idx = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (CHUNKS[mid].t0 - 0.12 <= g) {
      idx = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  if (idx < 0) return null;
  const c = CHUNKS[idx];
  const next = CHUNKS[idx + 1] ?? null;
  // hold after the chunk ends: until the next chunk, at most 0.6 s
  const holdEnd = Math.min(c.t1 + 0.6, next ? next.t0 - 0.12 : Infinity);
  if (g > holdEnd) return null;
  return { c, next };
}

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const g = frame / FPS;
  const hit = chunkAt(g);
  if (!hit) return null;
  const { c, next } = hit;
  const holdEnd = Math.min(c.t1 + 0.6, next ? next.t0 - 0.12 : Infinity);
  const inP = ease((g - (c.t0 - 0.12)) / 0.16);
  const outP =
    next && next.seg === c.seg && next.t0 - c.t1 < 0.3
      ? 1
      : ease((holdEnd - g) / 0.14);
  const op = Math.min(inP, outP);
  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          marginBottom: 74,
          maxWidth: 1500,
          padding: "6px 22px 10px",
          textAlign: "center",
          opacity: op,
          transform: `translateY(${(1 - inP) * 14}px) scale(${0.96 + 0.04 * inP})`,
          fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', sans-serif",
          fontWeight: 700,
          fontSize: 50,
          lineHeight: 1.42,
          letterSpacing: 0.2,
          color: "#ffffff",
          WebkitTextStroke: "1.5px rgba(10,10,14,0.85)",
          paintOrder: "stroke fill",
          textShadow: "0 3px 0 rgba(0,0,0,0.55), 0 0 14px rgba(0,0,0,0.55)",
        }}
      >
        {c.words.map((w, i) => {
          const active = g >= w.t0 - 0.03 && g < w.t1 + 0.02;
          const said = g >= w.t1;
          // pop: quick rise to 1.08 then settle to 1.03 while the word lasts
          const k = active ? (g - (w.t0 - 0.03)) / 0.12 : 0;
          const pop = active
            ? k < 1
              ? 1 + 0.08 * ease(k)
              : 1.08 - 0.05 * ease((k - 1) / 1.5)
            : 1;
          const glow = active ? 1 : 0;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                margin: "0 0.14em",
                transform: `scale(${pop.toFixed(3)})`,
                transformOrigin: "50% 70%",
                color: active
                  ? "#ffd84a"
                  : said
                    ? "#ffffff"
                    : "rgba(255,255,255,0.92)",
                textShadow: glow
                  ? "0 3px 0 rgba(0,0,0,0.55), 0 0 10px rgba(255,200,60,0.75), 0 0 22px rgba(255,180,40,0.45)"
                  : undefined,
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
