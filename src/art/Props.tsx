import React from 'react';
import { clamp } from '../lib/anim';

const OUT = '#2b1d17';

/** Hero Prop 1: Board V1 — ornate leaf motif crowding inward, narrow/cramped letter spacing on ‘পাতাঘর’ */
export const SignboardV1: React.FC<{
  x: number;
  y: number;
  s?: number;
  rot?: number;
  ropes?: boolean;
  paintProgress?: number; // 0..1 for macro painting shots
  distanceBlur?: number; // 0..1 for passerby/child POV showing leaf dominance over cramped text
}> = ({ x, y, s = 1, rot = 0, ropes = true, paintProgress = 1, distanceBlur = 0 }) => {
  const w = 420;
  const h = 176;
  const p = clamp(paintProgress, 0, 1);

  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {/* Hanging ropes & mounting nails */}
      {ropes && (
        <g stroke="#5c4631" strokeWidth={4.5} fill="none">
          <line x1={-155} y1={-h / 2} x2={-155} y2={-h / 2 - 42} />
          <line x1={155} y1={-h / 2} x2={155} y2={-h / 2 - 42} />
          <circle cx={-155} cy={-h / 2 - 42} r={5} fill="#3d2e20" stroke={OUT} strokeWidth={2} />
          <circle cx={155} cy={-h / 2 - 42} r={5} fill="#3d2e20" stroke={OUT} strokeWidth={2} />
        </g>
      )}

      {/* Drop shadow */}
      <rect x={-w / 2 + 6} y={-h / 2 + 8} width={w} height={h} rx={8} fill="#000" opacity={0.28} />

      {/* Aged wooden board frame & base */}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill="#6b4628" stroke={OUT} strokeWidth={4} />
      {/* Inner painted green panel */}
      <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w - 20} height={h - 20} rx={4} fill="#1b4d32" stroke="#123622" strokeWidth={2.5} />

      {/* Horizontal wood grain & plank seams (locked across V1 & V2) */}
      <g stroke="#113320" strokeWidth={1.6} opacity={0.55}>
        <line x1={-w / 2 + 12} y1={-28} x2={w / 2 - 12} y2={-28} />
        <line x1={-w / 2 + 12} y1={28} x2={w / 2 - 12} y2={28} />
        <path d="M -180 -55 Q -60 -62 90 -52 M -140 54 Q 20 62 170 50" fill="none" />
      </g>

      {/* Corner mounting screws */}
      {[-155, 155].map((sx) => (
        <circle key={sx} cx={sx} cy={-h / 2 + 20} r={4.5} fill="#8b949c" stroke={OUT} strokeWidth={1.8} />
      ))}

      {/* Ornate, oversized hand-painted leaf vine border that crowds the center */}
      <g opacity={0.96}>
        {/* Top & bottom thick leafy vines */}
        {[-165, -120, -75, -30, 15, 60, 105, 150].map((lx, i) => (
          <g key={`t${i}`} transform={`translate(${lx} ${-h / 2 + 30}) rotate(${i % 2 === 0 ? 18 : -14})`}>
            <path d="M 0 0 C 14 -16 34 -14 42 2 C 28 16 12 14 0 0 Z" fill="#68b85e" stroke="#102e1c" strokeWidth={1.8} />
            <path d="M 2 0 L 34 1" stroke="#d9eb9b" strokeWidth={1.5} />
          </g>
        ))}
        {[-160, -115, -70, -25, 20, 65, 110, 155].map((lx, i) => (
          <g key={`b${i}`} transform={`translate(${lx} ${h / 2 - 30}) rotate(${i % 2 === 0 ? -18 : 15})`}>
            <path d="M 0 0 C 14 -16 34 -14 42 2 C 28 16 12 14 0 0 Z" fill="#68b85e" stroke="#102e1c" strokeWidth={1.8} />
            <path d="M 2 0 L 34 1" stroke="#d9eb9b" strokeWidth={1.5} />
          </g>
        ))}
        {/* Left & right large decorative leaf clusters crowding toward the text */}
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${side * 138} 0) scale(${side} 1)`}>
            <path d="M -30 -45 Q -5 0 -30 45" stroke="#8ad468" strokeWidth={3.5} fill="none" />
            {[-32, -8, 16, 36].map((ly, j) => (
              <g key={j} transform={`translate(-16 ${ly}) rotate(${j % 2 === 0 ? -25 : 22})`}>
                <path d="M 0 0 C 18 -18 42 -15 52 2 C 36 18 16 16 0 0 Z" fill="#7bd164" stroke="#102e1c" strokeWidth={1.8} />
                <path d="M 3 0 L 42 1" stroke="#e8f5aa" strokeWidth={1.6} />
              </g>
            ))}
          </g>
        ))}
      </g>

      {/* V1 Bengali Typography: Correct glyphs ‘পাতাঘর’, but cramped letter-spacing & crowded by leaves */}
      <g opacity={clamp(p * 1.15, 0.2, 1) * (1 - distanceBlur * 0.52)}>
        <text
          x={0}
          y={10}
          textAnchor="middle"
          fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
          fontSize={44}
          fontWeight={700}
          letterSpacing="-4.5px"
          fill="#d9be4c"
          stroke="#163b25"
          strokeWidth={1.5}
          style={{ filter: distanceBlur > 0.1 ? `blur(${distanceBlur * 2.2}px)` : undefined }}
        >
          পাতাঘর
        </text>
        {/* Flourish tail that merges 'পাতা' and 'ঘর' visually */}
        <path
          d="M -58 -22 Q 0 -32 62 -20 M -52 18 Q 10 28 58 14"
          stroke="#c9b042"
          strokeWidth={2.4}
          fill="none"
          opacity={0.85}
        />
        <text
          x={0}
          y={38}
          textAnchor="middle"
          fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
          fontSize={13}
          fontWeight={600}
          letterSpacing="-1px"
          fill="#9ec48d"
          opacity={0.75 * (1 - distanceBlur * 0.7)}
        >
          বই ও পাঠচক্র
        </text>
      </g>
    </g>
  );
};

/** Hero Prop 2: Board V2 / V2.1 — Enlarged main word, clear letter spacing, readable lower line, preserved leaf motif */
export const SignboardV2: React.FC<{
  x: number;
  y: number;
  s?: number;
  rot?: number;
  ropes?: boolean;
  paintProgress?: number; // 0..1 for SH28 paint-up montage
  showChalkGuides?: boolean; // SH27 measurement grid
  subLineScale?: number; // 0.75 in SH30-31 (V2.0), 1.08 in SH32-40 (V2.1)
  signatures?: number; // 0..1 for SH38-40 dual signatures ('অক্ষর: জলাল' & 'নকশা: নাবিল')
}> = ({
  x,
  y,
  s = 1,
  rot = 0,
  ropes = true,
  paintProgress = 1,
  showChalkGuides = false,
  subLineScale = 1.05,
  signatures = 0,
}) => {
  const w = 420;
  const h = 176;
  const p = clamp(paintProgress, 0, 1);

  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {ropes && (
        <g stroke="#5c4631" strokeWidth={4.5} fill="none">
          <line x1={-155} y1={-h / 2} x2={-155} y2={-h / 2 - 42} />
          <line x1={155} y1={-h / 2} x2={155} y2={-h / 2 - 42} />
          <circle cx={-155} cy={-h / 2 - 42} r={5} fill="#3d2e20" stroke={OUT} strokeWidth={2} />
          <circle cx={155} cy={-h / 2 - 42} r={5} fill="#3d2e20" stroke={OUT} strokeWidth={2} />
        </g>
      )}

      {/* Drop shadow */}
      <rect x={-w / 2 + 6} y={-h / 2 + 8} width={w} height={h} rx={8} fill="#000" opacity={0.28} />

      {/* Identical wooden board & green surface as V1 */}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill="#6b4628" stroke={OUT} strokeWidth={4} />
      <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w - 20} height={h - 20} rx={4} fill="#16422b" stroke="#0f2e1d" strokeWidth={2.5} />

      {/* Identical wood grain */}
      <g stroke="#0f2e1d" strokeWidth={1.6} opacity={0.55}>
        <line x1={-w / 2 + 12} y1={-28} x2={w / 2 - 12} y2={-28} />
        <line x1={-w / 2 + 12} y1={28} x2={w / 2 - 12} y2={28} />
        <path d="M -180 -55 Q -60 -62 90 -52 M -140 54 Q 20 62 170 50" fill="none" />
      </g>

      {/* Identical screw positions */}
      {[-155, 155].map((sx) => (
        <circle key={sx} cx={sx} cy={-h / 2 + 20} r={4.5} fill="#8b949c" stroke={OUT} strokeWidth={1.8} />
      ))}

      {/* Optional Chalk Grid Guides during SH27 */}
      {showChalkGuides && (
        <g stroke="#d8e8dc" strokeWidth={1.3} strokeDasharray="5 4" opacity={0.65} fill="none">
          <rect x={-148} y={-54} width={296} height={68} />
          <line x1={-74} y1={-54} x2={-74} y2={14} />
          <line x1={0} y1={-54} x2={0} y2={14} />
          <line x1={74} y1={-54} x2={74} y2={14} />
          <rect x={-120} y={24} width={240} height={28} />
        </g>
      )}

      {/* Refined, balanced hand-painted corner leaf motifs (preserving Jalal's artisan touch without crowding text) */}
      {p > 0.15 && (
        <g opacity={clamp((p - 0.15) * 1.6, 0, 1)}>
          {[-1, 1].map((sx) => (
            <g key={sx} transform={`translate(${sx * 168} -6) scale(${sx} 1)`}>
              <path d="M 0 -46 Q 10 0 0 46" stroke="#74c762" strokeWidth={3} fill="none" />
              {[-30, 0, 30].map((ly, i) => (
                <g key={i} transform={`translate(2 ${ly}) rotate(${i === 1 ? 0 : i === 0 ? -24 : 24})`}>
                  <path d="M 0 0 C 12 -12 26 -10 32 0 C 24 11 10 10 0 0 Z" fill="#7bd164" stroke="#0f2e1d" strokeWidth={1.6} />
                  <path d="M 2 0 L 26 0" stroke="#e9f7b2" strokeWidth={1.3} />
                </g>
              ))}
            </g>
          ))}
        </g>
      )}

      {/* V2 Main Heading: Enlarged, well-spaced ‘পাতাঘর’ */}
      {p > 0.05 && (
        <g opacity={clamp(p * 1.35, 0, 1)}>
          <clipPath id="v2-reveal">
            <rect x={-180} y={-75} width={360 * clamp(p * 1.25, 0, 1)} height={150} />
          </clipPath>
          <g clipPath="url(#v2-reveal)">
            <text
              x={0}
              y={0}
              textAnchor="middle"
              fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
              fontSize={64}
              fontWeight={800}
              letterSpacing="6px"
              fill="#ffe054"
              stroke="#0d291a"
              strokeWidth={4}
              paintOrder="stroke"
            >
              পাতাঘর
            </text>
            {/* Subtle hand-painted calligraphy serif accent under main word */}
            <path d="M -128 14 Q 0 21 128 14" stroke="#eab938" strokeWidth={2.8} fill="none" strokeLinecap="round" />
          </g>
        </g>
      )}

      {/* V2 / V2.1 Lower Line: ‘বই ও পাঠচক্র’ */}
      {p > 0.55 && (
        <g
          transform={`translate(0 44) scale(${subLineScale})`}
          opacity={clamp((p - 0.55) * 2.2, 0, 1)}
        >
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
            fontSize={21}
            fontWeight={700}
            letterSpacing="2px"
            fill="#f7f4e6"
            stroke="#0d291a"
            strokeWidth={2.6}
            paintOrder="stroke"
          >
            বই ও পাঠচক্র
          </text>
        </g>
      )}

      {/* SH38–SH40 Dual Signatures in the bottom corners — revealed stroke-by-stroke (0..0.5 Jalal, 0.5..1 Nabil) */}
      {signatures > 0 && (
        <g>
          <defs>
            <clipPath id={`sigJ-${Math.round(x)}-${Math.round(y)}`}>
              <rect x={-w / 2 + 20} y={h / 2 - 36} width={clamp(signatures / 0.5, 0, 1) * 96} height={26} />
            </clipPath>
            <clipPath id={`sigN-${Math.round(x)}-${Math.round(y)}`}>
              <rect x={w / 2 - 20 - 100} y={h / 2 - 36} width={clamp((signatures - 0.5) / 0.5, 0, 1) * 100} height={26} />
            </clipPath>
          </defs>
          <text
            x={-w / 2 + 24}
            y={h / 2 - 18}
            textAnchor="start"
            fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
            fontSize={12.5}
            fontWeight={700}
            fill="#d9e8c5"
            clipPath={`url(#sigJ-${Math.round(x)}-${Math.round(y)})`}
          >
            অক্ষর: জলাল
          </text>
          {signatures > 0.5 && (
            <text
              x={w / 2 - 24}
              y={h / 2 - 18}
              textAnchor="end"
              fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
              fontSize={12.5}
              fontWeight={700}
              fill="#d9e8c5"
              clipPath={`url(#sigN-${Math.round(x)}-${Math.round(y)})`}
            >
              নকশা: নাবিল
            </text>
          )}
        </g>
      )}
    </g>
  );
};

/** Hero Prop 3: Jalal's Own Shop Signboard (‘জলাল আর্ট’ -> ‘হাতে আঁকা ও ডিজাইনের কাজ’) */
export const JalalShopBoard: React.FC<{
  x: number;
  y: number;
  s?: number;
  upgraded?: boolean;
  tagline?: number; // 0..1 reveal of the hand-lettered sub-line (SH39)
}> = ({ x, y, s = 1, upgraded = false, tagline = 1 }) => {
  const w = 360;
  const h = 132;
  const tagId = `tag-${Math.round(x)}-${Math.round(y * 10)}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2 + 5} y={-h / 2 + 6} width={w} height={h} rx={6} fill="#000" opacity={0.25} />
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={6}
        fill={upgraded ? '#243c4c' : '#4a3828'}
        stroke={OUT}
        strokeWidth={4}
      />
      <rect
        x={-w / 2 + 8}
        y={-h / 2 + 8}
        width={w - 16}
        height={h - 16}
        rx={4}
        fill={upgraded ? '#1b3140' : '#3b2c1f'}
        stroke={upgraded ? '#c99b42' : '#7a6248'}
        strokeWidth={2}
      />
      <text
        x={0}
        y={upgraded ? -6 : 12}
        textAnchor="middle"
        fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
        fontSize={upgraded ? 44 : 46}
        fontWeight={800}
        letterSpacing="3px"
        fill={upgraded ? '#ffe066' : '#d6c39c'}
        stroke={OUT}
        strokeWidth={3}
        paintOrder="stroke"
      >
        জলাল আর্ট
      </text>
      {upgraded && tagline > 0 && (
        <clipPath id={tagId}>
          <rect x={-150} y={10} width={300 * clamp(tagline, 0, 1)} height={34} />
        </clipPath>
      )}
      {upgraded && tagline > 0 && (
        <text
          clipPath={`url(#${tagId})`}
          x={0}
          y={34}
          textAnchor="middle"
          fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
          fontSize={19}
          fontWeight={700}
          letterSpacing="1.5px"
          fill="#e8f2f5"
          stroke={OUT}
          strokeWidth={2}
          paintOrder="stroke"
        >
          হাতে আঁকা ও ডিজাইনের কাজ
        </text>
      )}
    </g>
  );
};

/** Nabil's Layout Paper on table / insert view */
export const LayoutPaperSheet: React.FC<{
  x: number;
  y: number;
  s?: number;
  rot?: number;
  showGuides?: boolean;
  potatoLeafBlob?: boolean;
}> = ({ x, y, s = 1, rot = 0, showGuides = true, potatoLeafBlob = false }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-110} y={-70} width={220} height={140} rx={4} fill="#f7f3e6" stroke={OUT} strokeWidth={3} />
    {showGuides && (
      <g stroke="#c96b4b" strokeWidth={1.4} strokeDasharray="4 3" fill="none" opacity={0.8}>
        <rect x={-86} y={-42} width={172} height={46} />
        <line x1={-43} y1={-42} x2={-43} y2={4} />
        <line x1={0} y1={-42} x2={0} y2={4} />
        <line x1={43} y1={-42} x2={43} y2={4} />
        <rect x={-72} y={14} width={144} height={22} />
      </g>
    )}
    <text
      x={0}
      y={-8}
      textAnchor="middle"
      fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
      fontSize={34}
      fontWeight={800}
      letterSpacing="5px"
      fill="#1e2a33"
    >
      পাতাঘর
    </text>
    <text
      x={0}
      y={30}
      textAnchor="middle"
      fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
      fontSize={15}
      fontWeight={700}
      letterSpacing="1.5px"
      fill="#3d5261"
    >
      বই ও পাঠচক্র
    </text>
    {/* SH26 funny moment: Nabil's over-loaded paint blob looking like a potato sack ("আলুর বস্তা") */}
    {potatoLeafBlob && (
      <g transform="translate(76 -26)">
        <path
          d="M -14 -8 C -18 -20 4 -26 16 -14 C 26 -4 22 16 6 18 C -10 20 -18 6 -14 -8 Z"
          fill="#2d7a46"
          stroke={OUT}
          strokeWidth={2.2}
        />
        <circle cx={4} cy={2} r={6} fill="#4ca662" opacity={0.7} />
      </g>
    )}
  </g>
);

/** Paint pots, wiping cloth, ruler, and brush jar on Jalal's worktable */
export const PaintPotsAndTools: React.FC<{ x: number; y: number; s?: number; openPot?: boolean }> = ({
  x,
  y,
  s = 1,
  openPot = true,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* Wiping rag/cloth */}
    <path d="M -88 4 Q -62 -8 -38 4 Q -52 16 -84 12 Z" fill="#d4c4a8" stroke={OUT} strokeWidth={2.5} />
    <path d="M -72 2 Q -58 -2 -48 4" stroke="#2e7045" strokeWidth={3} fill="none" opacity={0.7} />
    {/* Green paint tin */}
    <rect x={-26} y={-34} width={34} height={42} rx={3} fill="#7c878e" stroke={OUT} strokeWidth={2.8} />
    <rect x={-26} y={-22} width={34} height={18} fill="#1b4d32" />
    <ellipse cx={-9} cy={-34} rx={17} ry={5} fill="#1b4d32" stroke={OUT} strokeWidth={2.5} />
    {/* Yellow paint tin */}
    <rect x={16} y={-30} width={32} height={38} rx={3} fill="#8b949c" stroke={OUT} strokeWidth={2.8} />
    <rect x={16} y={-18} width={32} height={15} fill="#e8b931" />
    <ellipse cx={32} cy={-30} rx={16} ry={4.5} fill="#ffe054" stroke={OUT} strokeWidth={2.5} />
    {/* Open tin lid resting beside */}
    {openPot && <ellipse cx={64} cy={4} rx={15} ry={4.5} fill="#9aa3ab" stroke={OUT} strokeWidth={2.4} />}
  </g>
);

/** Bangladeshi Cycle-Rickshaw (SH33 customer arrival) */
export const Rickshaw: React.FC<{
  x: number;
  y: number;
  s?: number;
  wheelRot?: number; // degrees
}> = ({ x, y, s = 1, wheelRot = 0 }) => {
  const wheel = (wx: number, wy: number, r: number) => (
    <g transform={`translate(${wx} ${wy})`}>
      <ellipse cx={0} cy={r + 3} rx={r * 0.85} ry={6} fill="#000" opacity={0.3} />
      <g transform={`rotate(${wheelRot})`}>
        <circle cx={0} cy={0} r={r} fill="none" stroke="#1e1c1a" strokeWidth={7} />
        <circle cx={0} cy={0} r={r - 5} fill="none" stroke="#b8c0c8" strokeWidth={2.5} />
        {[0, 30, 60, 90, 120, 150].map((a) => (
          <line
            key={a}
            x1={Math.cos((a * Math.PI) / 180) * -r}
            y1={Math.sin((a * Math.PI) / 180) * -r}
            x2={Math.cos((a * Math.PI) / 180) * r}
            y2={Math.sin((a * Math.PI) / 180) * r}
            stroke="#b8c0c8"
            strokeWidth={1.6}
          />
        ))}
        <circle cx={0} cy={0} r={6} fill="#4a525a" stroke={OUT} strokeWidth={2} />
      </g>
    </g>
  );

  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* Rear passenger body & colorful hood */}
      <path
        d="M -145 -95 L -35 -95 L -20 -35 L -155 -35 Z"
        fill="#245c46"
        stroke={OUT}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      {/* Traditional Bangladeshi rickshaw hood arch */}
      <path
        d="M -152 -95 C -165 -210 -55 -225 -35 -95 Z"
        fill="#c94a38"
        stroke={OUT}
        strokeWidth={3.5}
      />
      <path
        d="M -142 -110 C -150 -190 -65 -202 -45 -110 Z"
        fill="#eab938"
        stroke={OUT}
        strokeWidth={2.5}
      />
      {/* Seat cushion & footboard */}
      <rect x={-140} y={-98} width={88} height={22} rx={6} fill="#386894" stroke={OUT} strokeWidth={2.8} />
      <path d="M -35 -35 L 95 -35 L 65 -95" stroke="#2c3e35" strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* Handlebars & front fork */}
      <path d="M 55 -135 L 95 -12 L 105 -12" stroke="#2c3e35" strokeWidth={5.5} fill="none" strokeLinecap="round" />
      <path d="M 40 -140 L 68 -132" stroke={OUT} strokeWidth={6} strokeLinecap="round" />
      {/* Wheels contacting ground at y = 0 */}
      {wheel(-95, -52, 52)}
      {wheel(100, -48, 48)}
    </g>
  );
};

/** Stack of books for Tania's bookshop table & children reading */
export const BookStack: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-38} y={-14} width={76} height={14} rx={2} fill="#8c3b32" stroke={OUT} strokeWidth={2.5} />
    <rect x={-34} y={-11} width={68} height={8} fill="#f2ead8" />
    <rect x={-34} y={-28} width={68} height={14} rx={2} fill="#2e6347" stroke={OUT} strokeWidth={2.5} />
    <rect x={-30} y={-25} width={60} height={8} fill="#f2ead8" />
    <rect x={-30} y={-41} width={60} height={13} rx={2} fill="#d49b38" stroke={OUT} strokeWidth={2.5} />
  </g>
);

/** Market Tea Glass (SH07 & SH23 memory motif) */
export const TeaGlass: React.FC<{ x: number; y: number; s?: number; steam?: number }> = ({
  x,
  y,
  s = 1,
  steam = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -12 -32 L 12 -32 L 9 0 L -9 0 Z" fill="#e6f0f2" fillOpacity={0.65} stroke={OUT} strokeWidth={2.4} />
    <path d="M -10.5 -22 L 10.5 -22 L 8.5 -2 L -8.5 -2 Z" fill="#b86b35" />
    {steam > 0 && (
      <path
        d="M -3 -38 Q -7 -48 -1 -56 M 4 -36 Q 8 -46 2 -54"
        stroke="#fff"
        strokeWidth={2}
        fill="none"
        opacity={0.45 * steam}
        strokeLinecap="round"
      />
    )}
  </g>
);

/** Digital Printed Flex Roll (SH08 modern contrast) */
export const DigitalFlexBanner: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-95} y={-36} width={190} height={72} rx={3} fill="#e8eef2" stroke={OUT} strokeWidth={3} />
    <rect x={-88} y={-29} width={176} height={58} fill="#28588c" />
    <rect x={-72} y={-14} width={144} height={14} rx={2} fill="#fff" opacity={0.9} />
    <rect x={-52} y={8} width={104} height={9} rx={2} fill="#ffd24c" opacity={0.9} />
    {/* Rolled vinyl cylinder on right edge */}
    <rect x={88} y={-40} width={16} height={80} rx={6} fill="#cfd8de" stroke={OUT} strokeWidth={2.8} />
  </g>
);

/** Bamboo ladder (মই) leaning on a wall. Foot on the ground at (footX, footY), top resting at (topX, topY). */
export const BambooLadder: React.FC<{ footX: number; footY: number; topX: number; topY: number; rung: number; s?: number }> = ({
  footX,
  footY,
  topX,
  topY,
  rung,
  s = 0.376,
}) => {
  const half = 74 * s; // rail half-spacing (≈ 0.36 m at this depth)
  const n = Math.floor((footY - 12 - topY) / rung);
  const at = (y: number) => footX + ((topX - footX) * (footY - y)) / (footY - topY);
  const railW = 9 * s + 2;
  return (
    <g>
      {/* contact shadow + soft shadow of the ladder on the wall */}
      <ellipse cx={footX} cy={footY + 2} rx={half + 14} ry={5} fill="#000" opacity={0.22} />
      <path d={`M ${footX - half + 10} ${footY - 6} L ${topX - half + 12} ${topY + 6} L ${topX + half + 12} ${topY + 6} L ${footX + half + 10} ${footY - 6} Z`} fill="#000" opacity={0.07} />
      {[-1, 1].map((k) => (
        <g key={k}>
          <line x1={footX + k * half} y1={footY} x2={topX + k * half} y2={topY - 8} stroke={OUT} strokeWidth={railW + 3} strokeLinecap="round" />
          <line x1={footX + k * half} y1={footY} x2={topX + k * half} y2={topY - 8} stroke="#b8945a" strokeWidth={railW} strokeLinecap="round" />
          {/* bamboo nodes */}
          {Array.from({ length: 5 }).map((_, i) => {
            const y = footY - ((i + 0.5) / 5) * (footY - topY);
            return <line key={i} x1={at(y) + k * half - railW / 2} y1={y} x2={at(y) + k * half + railW / 2} y2={y} stroke="#7d6236" strokeWidth={1.6} />;
          })}
        </g>
      ))}
      {Array.from({ length: n }).map((_, i) => {
        const y = footY - 12 - (i + 1) * rung;
        const x = at(y);
        return (
          <g key={i}>
            <line x1={x - half} y1={y} x2={x + half} y2={y} stroke={OUT} strokeWidth={railW + 1} strokeLinecap="round" />
            <line x1={x - half} y1={y} x2={x + half} y2={y} stroke="#a7834c" strokeWidth={railW - 2} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};
