import React from 'react';
import { clamp, ik, lerp, mixHex, smooth, sway, V2 } from '../lib/anim';
import { breathWave, smoothSaccade, weightShift } from '../lib/life';
import type { Viseme } from '../lib/lipsync';

export type Expr =
  | 'neutral'
  | 'stern'
  | 'angry'
  | 'sad'
  | 'worried'
  | 'smile'
  | 'bitter'
  | 'surprised'
  | 'soft'
  | 'thinking';

// ba: brow angle (+ = knit/angry), bY: brow height, eye: openness, mc: mouth curve (+ smile),
// lid: upper-lid droop, ls: lid slant (+ inner corner low = anger, - outer low = sadness),
// sq: lower-lid squint / cheek raise (genuine smile), wr: forehead wrinkle
type EP = { ba: number; bY: number; eye: number; mc: number; asym?: number; lid: number; ls: number; sq: number; wr: number };
const EXPR: Record<Expr, EP> = {
  neutral: { ba: 0.05, bY: 0, eye: 1, mc: 0.1, lid: 0.14, ls: 0, sq: 0.05, wr: 0 },
  stern: { ba: 0.85, bY: 2, eye: 0.9, mc: -0.35, lid: 0.3, ls: 0.55, sq: 0.12, wr: 0 },
  angry: { ba: 1.15, bY: 3.5, eye: 0.86, mc: -0.7, lid: 0.36, ls: 0.95, sq: 0.18, wr: 0 },
  sad: { ba: -1.0, bY: -2.5, eye: 0.82, mc: -0.75, lid: 0.36, ls: -0.8, sq: 0, wr: 0.7 },
  worried: { ba: -0.8, bY: -5, eye: 1.04, mc: -0.4, lid: 0.08, ls: -0.5, sq: 0, wr: 1 },
  smile: { ba: -0.15, bY: -2, eye: 0.9, mc: 1, lid: 0.12, ls: 0, sq: 0.5, wr: 0 },
  bitter: { ba: 0.35, bY: 0.5, eye: 0.9, mc: -0.45, asym: 1, lid: 0.3, ls: 0.25, sq: 0.15, wr: 0 },
  surprised: { ba: -0.3, bY: -10, eye: 1.28, mc: 0, lid: 0, ls: 0, sq: 0, wr: 1 },
  soft: { ba: -0.45, bY: -1.5, eye: 0.95, mc: 0.5, lid: 0.2, ls: -0.2, sq: 0.3, wr: 0 },
  thinking: { ba: 0.45, bY: -2.5, eye: 0.92, mc: -0.15, asym: 1, lid: 0.26, ls: 0.25, sq: 0.1, wr: 0.3 },
};

// J = Jalal Chacha (58), N = Nabil, T = Tania, P = Passerby, K1/K2 = Children, W = Woman Customer, V = Bazaar Vendor/Rickshaw Puller
export type CharId = 'J' | 'N' | 'T' | 'P' | 'K1' | 'K2' | 'W' | 'V' | 'R' | 'X1' | 'X2' | 'X3';

export interface CharDef {
  nameBn: string;
  roleBn: string;
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle: 'comb' | 'messy' | 'short' | 'saree' | 'bun';
  shirt: string;
  pants: string;
  shoes: string;
  sleeve: 'long' | 'rolled';
  build: number;
  height: number;
  stubble?: boolean;
  mustache?: boolean;
  grey?: boolean;
  lungi?: boolean;
  lungiCheck?: string;
  salwar?: boolean;
  dupatta?: string;
  saree?: string;
  border?: string;
  paintFingers?: boolean;
  bag?: boolean;
  gamcha?: string;
  iris: string;
  belt: string;
}

export const CHARS: Record<CharId, CharDef> = {
  J: {
    nameBn: 'জলাল চাচা (৫৮)',
    roleBn: 'হাতে আঁকা সাইনবোর্ড শিল্পী',
    skin: '#b87d56',
    skinShade: '#9c6644',
    hair: '#383532',
    hairStyle: 'short',
    shirt: '#d6cfc2', // faded light cotton shirt
    pants: '#2b523d', // checked lungi base
    lungi: true,
    lungiCheck: '#1c3829',
    shoes: '#4a3525', // simple leather sandals
    sleeve: 'rolled',
    build: 0.96,
    height: 0.99,
    mustache: true,
    grey: true,
    paintFingers: true,
    iris: '#332012',
    belt: '#2e4536',
  },
  N: {
    nameBn: 'নাবিল',
    roleBn: 'কম্পিউটার গ্রাফিক ডিজাইনার',
    skin: '#c28860',
    skinShade: '#a66f4c',
    hair: '#1f1814',
    hairStyle: 'comb',
    shirt: '#3d6d78',
    pants: '#2b303c',
    shoes: '#362920',
    sleeve: 'rolled',
    build: 0.93,
    height: 1.01,
    iris: '#2e1d10',
    belt: '#241b14',
  },
  T: {
    nameBn: 'তানিয়া',
    roleBn: '‘পাতাঘর’ বইয়ের দোকানের উদ্যোক্তা',
    skin: '#bf855d',
    skinShade: '#a36c49',
    hair: '#1d1612',
    hairStyle: 'bun',
    shirt: '#9c483b', // terracotta kameez
    pants: '#e3dac9', // cream salwar
    salwar: true,
    dupatta: '#d69c42', // warm ochre dupatta
    shoes: '#473224',
    sleeve: 'long',
    build: 0.91,
    height: 0.94,
    iris: '#2c1a0e',
    belt: '#9c483b',
  },
  P: {
    nameBn: 'পথচারী',
    roleBn: 'বাজারের মানুষ (দৃশ্য ০১)',
    skin: '#b07650',
    skinShade: '#945f3e',
    hair: '#241d19',
    hairStyle: 'short',
    shirt: '#8c7d68',
    pants: '#4d3b2c',
    lungi: true,
    lungiCheck: '#33261b',
    shoes: '#3a2b20',
    sleeve: 'rolled',
    build: 1.05,
    height: 1.0,
    mustache: true,
    iris: '#2e1c10',
    belt: '#3b2d20',
  },
  K1: {
    nameBn: 'স্কুলশিশু ১',
    roleBn: 'প্রশ্নকারী ছোট ছেলে (দৃশ্য ০৪ ও ১০)',
    skin: '#c48b63',
    skinShade: '#a8714d',
    hair: '#1c1512',
    hairStyle: 'messy',
    shirt: '#5a8268',
    pants: '#323c4a',
    shoes: '#382c22',
    sleeve: 'rolled',
    build: 0.85,
    height: 0.67,
    bag: true,
    iris: '#2b190d',
    belt: '#29221c',
  },
  K2: {
    nameBn: 'স্কুলশিশু ২',
    roleBn: 'সহপাঠী শিশু (দৃশ্য ০৪ ও ১০)',
    skin: '#ba8058',
    skinShade: '#9e6844',
    hair: '#1f1814',
    hairStyle: 'short',
    shirt: '#c48c46',
    pants: '#363b45',
    shoes: '#382c22',
    sleeve: 'rolled',
    build: 0.83,
    height: 0.63,
    bag: true,
    iris: '#2b190d',
    belt: '#29221c',
  },
  W: {
    nameBn: 'বই কিনতে আসা খালা',
    roleBn: 'রিকশার যাত্রী অভিভাবক (দৃশ্য ০৯)',
    skin: '#b87e57',
    skinShade: '#9c6745',
    hair: '#261f1b',
    hairStyle: 'saree',
    shirt: '#355446',
    pants: '#2b473b',
    saree: '#3d6957',
    border: '#d49b42',
    shoes: '#38291f',
    sleeve: 'rolled',
    build: 0.98,
    height: 0.93,
    iris: '#2c1a10',
    belt: '#2a1d16',
  },
  V: {
    nameBn: 'দোকানি / রিকশাচালক',
    roleBn: 'হাটের পার্শ্ব চরিত্র',
    skin: '#a8704a',
    skinShade: '#8c5a39',
    hair: '#211b17',
    hairStyle: 'short',
    shirt: '#7d8778',
    pants: '#5c4332',
    lungi: true,
    lungiCheck: '#3d2b1f',
    gamcha: '#b84237',
    shoes: '#38291f',
    sleeve: 'rolled',
    build: 0.95,
    height: 0.97,
    stubble: true,
    iris: '#2c1a10',
    belt: '#3d2b1f',
  },
  R: {
    nameBn: 'রিকশাচালক',
    roleBn: 'রিকশাচালক (দৃশ্য ০৯)',
    skin: '#9c6643',
    skinShade: '#7f5032',
    hair: '#1d1714',
    hairStyle: 'short',
    shirt: '#c9c2a8',
    pants: '#3e4f5c',
    lungi: true,
    lungiCheck: '#26323b',
    gamcha: '#2f6d55',
    shoes: '#2f241b',
    sleeve: 'rolled',
    build: 0.9,
    height: 0.96,
    stubble: true,
    iris: '#2c1a10',
    belt: '#26323b',
  },
  X1: {
    nameBn: 'গ্রামবাসী ১',
    roleBn: 'পটভূমির পথচারী',
    skin: '#ad7550',
    skinShade: '#915e3d',
    hair: '#2a221d',
    hairStyle: 'short',
    shirt: '#4f6f8f',
    pants: '#d8d2c2',
    lungi: true,
    lungiCheck: '#9a9384',
    shoes: '#3a2b20',
    sleeve: 'long',
    build: 0.95,
    height: 0.98,
    iris: '#2e1c10',
    belt: '#3b2d20',
  },
  X2: {
    nameBn: 'গ্রামবাসী ২',
    roleBn: 'পটভূমির পথচারী',
    skin: '#b47b55',
    skinShade: '#986343',
    hair: '#231c18',
    hairStyle: 'saree',
    shirt: '#8a2f2a',
    pants: '#7a2a26',
    saree: '#a8423a',
    border: '#e0b44a',
    shoes: '#38291f',
    sleeve: 'rolled',
    build: 0.92,
    height: 0.92,
    iris: '#2c1a10',
    belt: '#2a1d16',
  },
  X3: {
    nameBn: 'গ্রামবাসী ৩',
    roleBn: 'পটভূমির বৃদ্ধ',
    skin: '#a9724d',
    skinShade: '#8d5c3b',
    hair: '#9a9590',
    hairStyle: 'short',
    shirt: '#e6e0d0',
    pants: '#6b5a48',
    lungi: true,
    lungiCheck: '#4a3d30',
    shoes: '#3a2b20',
    sleeve: 'long',
    build: 0.9,
    height: 0.95,
    mustache: true,
    grey: true,
    iris: '#2e1c10',
    belt: '#3b2d20',
  },
};

export interface ActorSpec {
  id: CharId;
  x: number;
  y?: number;
  flip?: boolean;
  scale?: number;
  expr?: Expr;
  expr2?: Expr;
  exprK?: number;
  lean?: number;
  tilt?: number;
  look?: number;
  lookY?: number;
  hf?: V2 | null; // front-hand world target
  hr?: V2 | null; // rear-hand world target
  walk?: number | null;
  walkBlend?: number;
  sit?: number;
  mouth?: number;
  vis?: Viseme;
  gest?: number;
  emph?: number;
  brush?: boolean; // holds the hero paint-stained brush in front hand
  brushPaint?: string; // paint tip color on brush
  paper?: boolean; // holds Nabil's layout paper in front hand
  notebook?: boolean; // holds Tania's notebook/book in front hand
  phone?: boolean; // holds smartphone in front hand
  ruler?: boolean; // holds wooden measuring ruler in rear/front hand
  op?: number;
  z?: 'back' | 'front';
  seed?: number;
  armsMask?: { front: boolean; rear: boolean };
  part?: 'all' | 'body' | 'arms';
  light?: number;
  dTilt?: number;
  dEmph?: number;
  anti?: number;
  noShadow?: boolean; // standing on a ladder rung / raised surface: no ground contact shadow
}

const OUT = '#2b1d17';
const UP = 130;
const LO = 120;
const HIP_Y = -272;
const LEG1 = 135;
const LEG2 = 120;
const ANKLE = 22;

const shade = (c: string, k: number) => mixHex(c, '#000000', k);
const lite = (c: string, k: number) => mixHex(c, '#ffffff', k);

function armIK(sx: number, sy: number, tx: number, ty: number, bend: 1 | -1) {
  const d = Math.hypot(tx - sx, ty - sy);
  if (Math.abs(tx - sx) < 75 && ty > sy + 80) {
    const L1 = UP * 0.95;
    const L2 = Math.max(d - L1 + 8, 50);
    const r = ik(sx, sy, tx, ty, L1, L2, bend);
    return { ...r, k: L2 / LO };
  }
  const k = clamp(d / 190, 0.55, 1);
  const r = ik(sx, sy, tx, ty, UP * k, LO * k, bend);
  return { ...r, k };
}

function elbowBend(sx: number, sy: number, tx: number, ty: number, side: 1 | -1): 1 | -1 {
  const score = (bend: 1 | -1) => {
    const { ex, ey } = armIK(sx, sy, tx, ty, bend);
    const inside = Math.max(0, 34 - ex * side) * 3.2;
    return (ey - sy) * 1 + (ex - sx) * side * 0.25 - inside;
  };
  return score(1) >= score(-1) ? 1 : -1;
}

function tubePath(x0: number, y0: number, x1: number, y1: number, w0: number, w1: number) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * 0.5;
  const ny = (dx / L) * 0.5;
  return `M ${x0 + nx * w0} ${y0 + ny * w0} L ${x1 + nx * w1} ${y1 + ny * w1} L ${x1 - nx * w1} ${y1 - ny * w1} L ${x0 - nx * w0} ${y0 - ny * w0} Z`;
}

const Tube: React.FC<{
  p: number[];
  w0: number;
  w1: number;
  fill: string;
  stroke?: string;
  sw?: number;
  opacity?: number;
}> = ({ p, w0, w1, fill, stroke, sw = 0, opacity = 1 }) => (
  <g fill={fill} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" opacity={opacity}>
    <path d={tubePath(p[0], p[1], p[2], p[3], w0, w1)} />
    <circle cx={p[0]} cy={p[1]} r={w0 / 2} />
    <circle cx={p[2]} cy={p[3]} r={w1 / 2} />
  </g>
);

/* ------------------------------ HAND + HELD PROPS ------------------------------ */
const Hand: React.FC<{
  x: number;
  y: number;
  ang: number;
  skin: string;
  shadeC: string;
  thumb: number;
  curl: number;
  paintFingers?: boolean;
  brush?: boolean;
  brushPaint?: string;
  paper?: boolean;
  notebook?: boolean;
  phone?: boolean;
  ruler?: boolean;
}> = ({
  x,
  y,
  ang,
  skin,
  shadeC,
  thumb,
  curl,
  paintFingers,
  brush,
  brushPaint = '#f2c94c',
  paper,
  notebook,
  phone,
  ruler,
}) => {
  const lens = [0.86, 1, 0.94, 0.74];
  const fx = [-9.5, -3.2, 3.2, 9.5];
  const hasTool = brush || paper || notebook || phone || ruler;
  const effCurl = hasTool ? Math.max(0.55, curl) : curl;
  const L = lerp(30, 19, effCurl);
  const spread = lerp(15, 2.5, effCurl);
  const th = thumb;

  return (
    <g transform={`translate(${x} ${y}) rotate(${ang - 90})`} strokeLinecap="round" strokeLinejoin="round">
      {/* outline underlay */}
      <g stroke={OUT} strokeWidth={10.5} fill="none">
        {fx.map((f, i) => {
          const a = (i - 1.5) * spread * th * -1 * (Math.PI / 180);
          const l = L * lens[i];
          const ex = f + Math.sin(a) * l + th * -effCurl * 3;
          const ey = 30 + Math.cos(a) * l * (1 - effCurl * 0.1);
          return <path key={i} d={`M ${f} 30 Q ${f + th * -effCurl * 2} ${30 + l * 0.55} ${ex} ${ey}`} />;
        })}
        <path
          d={`M ${th * 9} 10 Q ${th * (16 + (1 - effCurl) * 10)} 18 ${th * lerp(30, 17, effCurl)} 30`}
        />
      </g>
      <path
        d="M -13 -2 C -17 10 -16 26 -11 36 L 11 36 C 16 26 17 10 13 -2 Z"
        fill={skin}
        stroke={OUT}
        strokeWidth={3}
      />
      {/* fingers */}
      <g stroke={skin} strokeWidth={7.4} fill="none">
        {fx.map((f, i) => {
          const a = (i - 1.5) * spread * th * -1 * (Math.PI / 180);
          const l = L * lens[i];
          const ex = f + Math.sin(a) * l + th * -effCurl * 3;
          const ey = 30 + Math.cos(a) * l * (1 - effCurl * 0.1);
          return <path key={i} d={`M ${f} 30 Q ${f + th * -effCurl * 2} ${30 + l * 0.55} ${ex} ${ey}`} />;
        })}
        <path
          d={`M ${th * 9} 10 Q ${th * (16 + (1 - effCurl) * 10)} 18 ${th * lerp(30, 17, effCurl)} 30`}
          strokeWidth={8.6}
        />
      </g>
      {/* Jalal's dried paint marks on fingers (Character lock §2) */}
      {paintFingers && (
        <g opacity={0.82}>
          <circle cx={-3.2} cy={30 + L * 0.78} r={2.6} fill="#e8b838" />
          <circle cx={3.2} cy={30 + L * 0.72} r={2.3} fill="#2e7045" />
          <circle cx={th * 15} cy={24} r={2.2} fill="#e8b838" />
        </g>
      )}
      <g stroke={shadeC} strokeWidth={1.6} fill="none" opacity={0.7}>
        {[-6.4, 0, 6.4].map((f, i) => (
          <path key={i} d={`M ${f} 31 L ${f + th * -effCurl} ${31 + L * 0.5}`} />
        ))}
        <path d="M -10 33 Q 0 38 10 33" opacity={0.6} />
      </g>
      <path d="M 2 4 C 8 14 9 26 6 36 L 11 36 C 16 26 17 10 13 -2 Z" fill={shadeC} opacity={0.28} />

      {/* Hero Prop: Old Paint-Stained Brush held in hand */}
      {brush && (
        <g transform={`translate(${th * 4} 26) rotate(${th * -28})`}>
          {/* wooden handle */}
          <path d="M -3 -42 L 3 -42 L 4 18 L -4 18 Z" fill="#7a4e2d" stroke={OUT} strokeWidth={2.5} />
          <path d="M -2 -34 L 2 -34 L 3 -12 L -3 -12 Z" fill="#2e6b43" opacity={0.45} />
          {/* metal ferrule */}
          <rect x={-4.5} y={16} width={9} height={10} rx={1.5} fill="#b5bcc2" stroke={OUT} strokeWidth={2.2} />
          {/* bristles + wet paint tip */}
          <path
            d="M -4.5 26 C -6 36 -5 44 0 48 C 5 44 6 36 4.5 26 Z"
            fill="#2c241d"
            stroke={OUT}
            strokeWidth={2.2}
          />
          <path d="M -3.8 36 C -4 43 -2 47 0 49 C 2 47 4 43 3.8 36 Z" fill={brushPaint} />
        </g>
      )}

      {/* Nabil's folded layout paper */}
      {paper && (
        <g transform={`translate(${th * 8} 34) rotate(${th * -15})`}>
          <rect x={-26} y={-8} width={52} height={68} rx={3} fill="#f4efe2" stroke={OUT} strokeWidth={2.6} />
          <line x1={-18} y1={8} x2={18} y2={8} stroke="#2a5a40" strokeWidth={3.5} />
          <line x1={-14} y1={20} x2={14} y2={20} stroke="#7a8b99" strokeWidth={2} strokeDasharray="3 2" />
          <line x1={-18} y1={34} x2={18} y2={34} stroke="#9aa6b0" strokeWidth={1.6} />
          <rect x={-20} y={2} width={40} height={14} fill="none" stroke="#c9644a" strokeWidth={1.2} strokeDasharray="2 2" />
        </g>
      )}

      {/* Tania's notebook / book */}
      {notebook && (
        <g transform={`translate(${th * 6} 32) rotate(${th * -12})`}>
          <rect x={-24} y={-10} width={48} height={62} rx={4} fill="#365947" stroke={OUT} strokeWidth={2.8} />
          <rect x={-24} y={-10} width={8} height={62} fill="#233d30" stroke={OUT} strokeWidth={2} />
          <rect x={-10} y={4} width={26} height={16} rx={2} fill="#f2e6ce" stroke={OUT} strokeWidth={1.6} />
        </g>
      )}

      {/* Smartphone */}
      {phone && (
        <g transform={`translate(${th * 5} 28) rotate(${th * -18})`}>
          <rect x={-12} y={-6} width={24} height={44} rx={4} fill="#1e242b" stroke={OUT} strokeWidth={2.4} />
          <rect x={-9.5} y={-2} width={19} height={35} rx={2} fill="#7ab8d6" opacity={0.85} />
        </g>
      )}

      {/* Wooden Ruler */}
      {ruler && (
        <g transform={`translate(${th * 4} 28) rotate(${th * -75})`}>
          <rect x={-48} y={-5} width={96} height={10} rx={1.5} fill="#cfa15a" stroke={OUT} strokeWidth={2.2} />
          {[-36, -24, -12, 0, 12, 24, 36].map((rx) => (
            <line key={rx} x1={rx} y1={-5} x2={rx} y2={0} stroke={OUT} strokeWidth={1.4} />
          ))}
        </g>
      )}
    </g>
  );
};

/* ------------------------------ ARM ------------------------------ */
const Arm: React.FC<{
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  side: 1 | -1;
  w: number;
  d: CharDef;
  front: boolean;
  flat: boolean;
  curl: number;
  brush?: boolean;
  brushPaint?: string;
  paper?: boolean;
  notebook?: boolean;
  phone?: boolean;
  ruler?: boolean;
}> = ({
  sx,
  sy,
  tx,
  ty,
  side,
  w,
  d,
  front,
  flat,
  curl,
  brush,
  brushPaint,
  paper,
  notebook,
  phone,
  ruler,
}) => {
  const bend = elbowBend(sx, sy, tx, ty, side);
  const { ex, ey, hx, hy } = armIK(sx, sy, tx, ty, bend);
  let ang = (Math.atan2(hy - ey, hx - ex) * 180) / Math.PI;
  if (flat) {
    const r = (ang * Math.PI) / 180;
    const down = Math.sin(r);
    if (down > 0.5) {
      const dirX = Math.cos(r) >= 0.05 ? 1 : Math.cos(r) <= -0.05 ? -1 : -side;
      ang = (Math.atan2(0.5, 0.86 * dirX) * 180) / Math.PI;
    }
  }
  // Wrist: a relaxed hand never continues a steep forearm line rigidly; it settles toward gravity
  // (max ±38° away from the forearm) unless it is resting flat on a surface.
  if (!flat) {
    const fa = ang;
    const down = 90;
    let dlt = ((down - fa + 540) % 360) - 180;
    const relax = brush || paper || notebook || phone || ruler ? 0.18 : 0.32;
    dlt = clamp(dlt * relax, -38, 38);
    ang = fa + dlt;
  }
  // Thumb side: continuous, anatomically consistent (thumb on the upper / outer edge of the hand),
  // so a hand never flips to a backwards orientation when the forearm crosses the body.
  const ar = (ang * Math.PI) / 180;
  const thumbK = clamp((0.6 * side * Math.sin(ar) + 0.8 * Math.cos(ar)) * 2.2, -1, 1);
  const shirt = front ? d.shirt : shade(d.shirt, 0.22);
  const shirtDark = shade(shirt, 0.25);
  const skin = front ? d.skin : d.skinShade;
  const skinDark = shade(skin, 0.2);
  const rolled = d.sleeve === 'rolled';
  const foreC = rolled ? skin : shirt;
  const wUp0 = w;
  const wUp1 = w * 0.86;
  const wF0 = w * 0.8;
  const wF1 = w * 0.6;
  const up = [sx, sy, ex, ey];
  const fo = [ex, ey, hx, hy];
  const tucked = !front && Math.abs(ex) < Math.abs(sx) - 6;
  const fl = Math.hypot(hx - ex, hy - ey) || 1;
  const cx = ex + ((hx - ex) / fl) * 16;
  const cy = ey + ((hy - ey) / fl) * 16;
  const ca = (Math.atan2(hy - ey, hx - ex) * 180) / Math.PI;
  const wx = hx - ((hx - ex) / fl) * 9;
  const wy = hy - ((hy - ey) / fl) * 9;

  return (
    <g>
      <g>
        <Tube p={up} w0={wUp0} w1={wUp1} fill={OUT} stroke={OUT} sw={6.5} />
        <Tube p={fo} w0={wF0} w1={wF1} fill={OUT} stroke={OUT} sw={6.5} />
        {!tucked && <circle cx={sx} cy={sy} r={w * 0.5} fill={OUT} stroke={OUT} strokeWidth={6.5} />}
      </g>
      <Tube p={up} w0={wUp0} w1={wUp1} fill={shirt} />
      <Tube p={fo} w0={wF0} w1={wF1} fill={foreC} />
      <circle cx={ex} cy={ey} r={wUp1 / 2} fill={shirt} />
      {!tucked && <circle cx={sx} cy={sy} r={w * 0.48} fill={shirt} />}
      <Tube p={[sx + 3, sy + 3, ex + 3, ey + 3]} w0={wUp0 * 0.45} w1={wUp1 * 0.4} fill={shirtDark} opacity={0.35} />
      <Tube
        p={fo.map((v) => v + 2.5)}
        w0={wF0 * 0.4}
        w1={wF1 * 0.4}
        fill={rolled ? skinDark : shirtDark}
        opacity={0.3}
      />
      <path
        d={`M ${ex - 7} ${ey - 4} q 7 7 14 0`}
        stroke={shirtDark}
        strokeWidth={2.2}
        fill="none"
        opacity={0.55}
        transform={`rotate(${ca - 90} ${ex} ${ey})`}
      />
      {rolled ? (
        <g transform={`translate(${cx} ${cy}) rotate(${ca - 90})`}>
          <rect x={-wF0 * 0.62} y={-8} width={wF0 * 1.24} height={13} rx={6} fill={shirt} stroke={OUT} strokeWidth={3} />
          <path d={`M ${-wF0 * 0.5} -2 L ${wF0 * 0.5} -2`} stroke={shirtDark} strokeWidth={1.8} opacity={0.6} />
        </g>
      ) : (
        <g transform={`translate(${wx} ${wy}) rotate(${ca - 90})`}>
          <rect x={-wF1 * 0.66} y={-6} width={wF1 * 1.32} height={11} rx={4} fill={shirt} stroke={OUT} strokeWidth={2.8} />
        </g>
      )}
      <Hand
        x={hx}
        y={hy}
        ang={ang}
        skin={skin}
        shadeC={skinDark}
        thumb={thumbK}
        curl={curl}
        paintFingers={d.paintFingers}
        brush={brush}
        brushPaint={brushPaint}
        paper={paper}
        notebook={notebook}
        phone={phone}
        ruler={ruler}
      />
    </g>
  );
};

/* ------------------------------ LEG ------------------------------ */
const Leg: React.FC<{
  hx0: number;
  hy0: number;
  tx: number;
  ty: number;
  w: number;
  pants: string;
  shoes: string;
  dir: 1 | -1;
  rot: number;
  front: boolean;
  bareAnkle?: string;
  kneeDir?: 1 | -1;
}> = ({ hx0, hy0, tx, ty, w, pants, shoes, dir, rot, front, bareAnkle, kneeDir }) => {
  const { ex, ey, hx, hy } = ik(hx0, hy0, tx, ty, LEG1, LEG2, kneeDir ?? dir);
  const c = front ? pants : shade(pants, 0.22);
  const dk = shade(c, 0.28);
  const up = [hx0, hy0, ex, ey];
  const lo = [ex, ey, hx, hy];
  const sole = shade(shoes, 0.45);
  const la = (Math.atan2(hy - ey, hx - ex) * 180) / Math.PI;
  const loColor = bareAnkle ? (front ? bareAnkle : shade(bareAnkle, 0.18)) : c;

  return (
    <g>
      <g>
        <Tube p={up} w0={w * 1.04} w1={w * 0.8} fill={OUT} stroke={OUT} sw={6.5} />
        <Tube p={lo} w0={w * 0.78} w1={w * 0.6} fill={OUT} stroke={OUT} sw={6.5} />
      </g>
      <Tube p={up} w0={w * 1.04} w1={w * 0.8} fill={c} />
      <Tube p={lo} w0={w * 0.78} w1={w * 0.6} fill={loColor} />
      <circle cx={ex} cy={ey} r={w * 0.4} fill={c} />
      <Tube p={[hx0 + 5, hy0 + 8, ex + 4, ey]} w0={w * 0.4} w1={w * 0.3} fill={dk} opacity={0.35} />
      {!bareAnkle && (
        <g transform={`translate(${hx} ${hy}) rotate(${la - 90})`}>
          <rect x={-w * 0.36} y={-10} width={w * 0.72} height={14} rx={4} fill={dk} stroke={OUT} strokeWidth={3} />
        </g>
      )}
      {/* Sandal / Shoe */}
      <g transform={`translate(${hx} ${hy}) scale(${dir} 1) rotate(${rot})`}>
        {bareAnkle ? (
          <g>
            {/* Foot + Bengali leather sandal strap */}
            <path
              d="M -15 -3 L 12 -4 C 22 0 36 4 46 12 C 50 15 50 21 44 21 L -17 21 C -22 21 -22 7 -15 -3 Z"
              fill={loColor}
              stroke={OUT}
              strokeWidth={3}
            />
            <path d="M -19 16 L 48 16 L 45 23 L -18 23 Z" fill={sole} stroke={OUT} strokeWidth={2.4} />
            <path d="M -2 -3 C 8 -2 18 4 22 16 M 12 -1 C 20 2 28 7 32 16" stroke={shoes} strokeWidth={5.5} fill="none" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path
              d="M -16 -4 L 11 -6 C 20 -1 36 3 47 12 C 52 15 52 23 45 23 L -18 23 C -24 23 -24 8 -16 -4 Z"
              fill={shoes}
              stroke={OUT}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />
            <path d="M -20 17 L 49 17 L 46 23 L -19 23 Z" fill={sole} />
          </g>
        )}
      </g>
    </g>
  );
};

/* ------------------------------ HEAD ------------------------------ */
function Head({
  d,
  ep,
  vis,
  look,
  lookY,
  blink,
  uid,
  t,
  seed,
  emph,
  hairRot,
  hairDy,
}: {
  d: CharDef;
  ep: EP;
  vis: Viseme;
  look: number;
  lookY: number;
  blink: number;
  uid: string;
  t: number;
  seed: number;
  emph: number;
  hairRot: number;
  hairDy: number;
}) {
  const sac = smoothSaccade(t, seed);
  const sacX = sac.x * 0.15;
  const sacY = sac.y * 0.11;
  const lk = clamp(look + sacX, -1.1, 1.1);
  const lky = clamp(lookY + sacY, -1, 1);
  const hl = lk * 13;
  const hy = lky * 6;
  const eyeOpen = clamp(ep.eye * (1 - blink) * (1 - Math.max(0, lky) * 0.16), 0.04, 1.4);
  const mc = ep.mc;

  const brow = (side: -1 | 1) => {
    const asym = ep.asym && side === 1 ? 1 : 0;
    const lift = emph * 3.4;
    const inner = -28 + ep.bY + ep.ba * 9.5 - asym * 4 - lift;
    const outer = -29 + ep.bY - ep.ba * 5.5 - asym * 4 - lift * 0.6;
    const xi = side * 8 + hl;
    const xo = side * 36 + hl;
    const mid = Math.min(inner, outer) - 4.5 + Math.max(0, -ep.ba) * 1.5;
    const c = d.grey ? '#5c5854' : d.hair;
    // tapered brow: thick at the inner head, thin at the tail
    const w0 = 8.4;
    return (
      <g>
        <path
          d={`M ${xi} ${inner + w0 * 0.45} Q ${(xi + xo) / 2} ${mid + 2.6} ${xo} ${outer + 1} Q ${(xi + xo) / 2} ${mid - 3.2} ${xi} ${inner - w0 * 0.5} Z`}
          fill={c}
          stroke={c}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        {ep.ba > 0.5 && (
          <path d={`M ${side * 5 + hl} ${inner + 1} q ${side * -2} 5 ${side * -1} 10`} stroke={shade(d.skin, 0.35)} strokeWidth={1.8} fill="none" opacity={0.5 * clamp((ep.ba - 0.5) * 2)} strokeLinecap="round" />
        )}
      </g>
    );
  };

  const eye = (side: -1 | 1) => {
    const ex = side * 21 + hl;
    const iw = 11;
    const ih = 8.9 * eyeOpen;
    const px = lk * 4.6;
    const py = lky * 3.2;
    const cid = `ec-${uid}-${side}`;
    // upper lid: droop + slant (inner corner is toward the nose: -side direction)
    const lidBase = -ih + 2 * ih * clamp(ep.lid * (1 - blink), 0, 0.9);
    const slant = ep.ls * ih * 0.75 * (1 - blink);
    const yIn = lidBase + Math.max(0, slant) - Math.max(0, -slant) * 0.25;
    const yOut = lidBase + Math.max(0, -slant) - Math.max(0, slant) * 0.25;
    const xIn = -side * (iw + 2);
    const xOut = side * (iw + 2);
    const sq = clamp(ep.sq + Math.max(0, ep.mc) * 0.15, 0, 0.7);
    const loY = ih - 2 * ih * sq * 0.55;
    const lidD = `M ${xIn} ${yIn} Q 0 ${Math.min(yIn, yOut) - ih * 0.18} ${xOut} ${yOut}`;
    return (
      <g transform={`translate(${ex} ${-3 + hy})`}>
        <clipPath id={cid}>
          <ellipse rx={iw} ry={Math.max(0.6, ih)} />
        </clipPath>
        <ellipse rx={iw} ry={Math.max(0.6, ih)} fill="#f1e9dc" />
        <g clipPath={`url(#${cid})`}>
          <circle cx={px} cy={py} r={6.2} fill={`url(#iris-${uid})`} />
          <circle cx={px} cy={py} r={2.7} fill="#0d0705" />
          <circle cx={px + 2.1} cy={py - 2.2} r={1.7} fill="#fff" opacity={0.9} />
          {/* upper lid skin */}
          <path d={`${lidD} L ${xOut} ${-ih - 4} L ${xIn} ${-ih - 4} Z`} fill={d.skin} />
          <path d={lidD} stroke="#000" strokeOpacity={0.16} strokeWidth={4} fill="none" />
          {/* lower lid / cheek squint */}
          {sq > 0.04 && <path d={`M ${-iw - 2} ${ih + 4} L ${-iw - 2} ${ih} Q 0 ${loY - ih * 0.6} ${iw + 2} ${ih} L ${iw + 2} ${ih + 4} Z`} fill={d.skin} />}
        </g>
        <ellipse rx={iw} ry={Math.max(0.6, ih)} fill="none" stroke={OUT} strokeWidth={1.6} opacity={0.55} />
        {/* lash line follows the lid */}
        <path d={lidD} stroke={OUT} strokeWidth={3.4} fill="none" strokeLinecap="round" />
        {sq > 0.12 && (
          <path d={`M ${-iw * 0.8} ${ih + 3.5} Q 0 ${ih + 3.5 - 4 * sq} ${iw * 0.8} ${ih + 3.5}`} stroke={shade(d.skin, 0.32)} strokeWidth={1.7} fill="none" opacity={0.7} strokeLinecap="round" />
        )}
      </g>
    );
  };

  // ---- mouth: a clean cartoon mouth (dark interior, thin outline, soft lower-lip shade; no red lip ring)
  const open = clamp(vis.open, 0, 1);
  const wide = clamp(vis.wide, -1, 1);
  const press = clamp(vis.press, 0, 1);
  const female = d.hairStyle === 'bun' || d.hairStyle === 'saree';
  const m0 = d.mustache ? 41 : 39.5;
  const oh = open * 15.5 * (1 - press);
  const hw = clamp(13.5 + mc * 2.6 + wide * 4.2 - Math.max(0, -wide) * open * 2 + open * 1.5, 7.5, 21);
  const cornerY = m0 - mc * 4.2 + (ep.asym ? 0 : 0);
  const asymY = ep.asym ? -2.5 : 0; // one corner pulled (bitter / thinking)
  const topY = m0 - oh * 0.12 + mc * 1.2;
  const botY = m0 + oh * 1.05 + mc * 2.2 + (oh > 0.5 ? 1 : 0);
  const mx = hl * 0.9;
  const mClip = `mclip-${uid}`;
  const isOpen = oh > 1.3;
  const teethH = clamp(oh * 0.42, 0, 5.5) * vis.teeth;
  const lipShade = female ? mixHex(d.skin, '#8f3f3c', 0.38) : shade(d.skin, 0.28);
  const lineC = mixHex(OUT, d.skin, 0.12);
  const shapeD = `M ${-hw} ${cornerY} C ${-hw * 0.5} ${topY} ${hw * 0.5} ${topY} ${hw} ${cornerY + asymY} C ${hw * 0.6} ${botY} ${-hw * 0.6} ${botY} ${-hw} ${cornerY} Z`;
  const closedMid = m0 + mc * 4.2 + press * 0.4;
  const mouthEl = (
    <g transform={`translate(${mx} 0)`}>
      {isOpen ? (
        <g>
          <clipPath id={mClip}>
            <path d={shapeD} />
          </clipPath>
          <path d={shapeD} fill="#4a1d1a" />
          <g clipPath={`url(#${mClip})`}>
            {teethH > 0.6 && <rect x={-hw} y={topY - 4} width={hw * 2} height={teethH + 4} fill="#f2ebdd" />}
            {oh > 5 && <ellipse cx={0} cy={botY + 1} rx={hw * 0.62} ry={2 + oh * 0.28 * (0.4 + vis.tongue)} fill="#a8504a" />}
          </g>
          <path d={shapeD} fill="none" stroke={lineC} strokeWidth={2.3} strokeLinejoin="round" />
          {/* soft lower lip volume */}
          <path d={`M ${-hw * 0.55} ${botY + 4.5} Q 0 ${botY + 8} ${hw * 0.55} ${botY + 4.5}`} stroke={lipShade} strokeWidth={2.4} fill="none" opacity={0.55} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <path
            d={`M ${-hw} ${cornerY} Q 0 ${closedMid + oh * 0.5} ${hw} ${cornerY + asymY}`}
            stroke={lineC}
            strokeWidth={2.6 + press * 0.6}
            fill="none"
            strokeLinecap="round"
          />
          <path d={`M ${-hw * 0.5} ${closedMid + 6} Q 0 ${closedMid + 8.5} ${hw * 0.5} ${closedMid + 6}`} stroke={lipShade} strokeWidth={2.2} fill="none" opacity={female ? 0.6 : 0.4} strokeLinecap="round" />
        </g>
      )}
      {/* smile corners / frown corners */}
      {mc > 0.35 && (
        <g stroke={shade(d.skin, 0.35)} strokeWidth={1.7} fill="none" opacity={0.55 * clamp((mc - 0.35) * 2)} strokeLinecap="round">
          <path d={`M ${-hw - 2} ${cornerY - 3} q -3 3 -1 6`} />
          <path d={`M ${hw + 2} ${cornerY - 3 + asymY} q 3 3 1 6`} />
        </g>
      )}
    </g>
  );

  // cheeks (raised + faint warmth in a smile), forehead lines for worry / surprise
  const cheekK = clamp(ep.sq * 1.6 + Math.max(0, mc) * 0.4, 0, 1);
  const faceExtras = (
    <g pointerEvents="none">
      {cheekK > 0.05 && (
        <g opacity={0.22 * cheekK}>
          <ellipse cx={-29 + hl * 0.6} cy={22} rx={10} ry={6} fill={female ? '#d86a5e' : '#c9654f'} />
          <ellipse cx={29 + hl * 0.6} cy={22} rx={10} ry={6} fill={female ? '#d86a5e' : '#c9654f'} />
        </g>
      )}
      {(ep.wr > 0.05 || d.grey) && (
        <g stroke={shade(d.skin, 0.33)} strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={clamp(ep.wr * 0.6 + (d.grey ? 0.18 : 0))}>
          <path d={`M ${-18 + hl * 0.4} -44 Q ${hl * 0.4} ${-48 - ep.wr * 2} ${18 + hl * 0.4} -44`} />
          <path d={`M ${-13 + hl * 0.4} -37 Q ${hl * 0.4} ${-40 - ep.wr * 2} ${13 + hl * 0.4} -37`} />
        </g>
      )}
      {mc > 0.4 && (
        <g stroke={shade(d.skin, 0.3)} strokeWidth={1.5} fill="none" opacity={0.35 * clamp((mc - 0.4) * 2)} strokeLinecap="round">
          <path d={`M ${-16 + hl} 24 q -6 9 -4 17`} />
          <path d={`M ${16 + hl} 24 q 6 9 4 17`} />
        </g>
      )}
    </g>
  );

  const hairBack =
    d.hairStyle === 'saree' ? (
      <path d="M -60 30 C -72 -60 -34 -92 0 -92 C 34 -92 72 -60 60 30 L 40 40 L -40 40 Z" fill={d.saree} stroke={OUT} strokeWidth={3.5} />
    ) : d.hairStyle === 'bun' ? (
      <g>
        <circle cx={-38} cy={-26} r={22} fill={d.hair} stroke={OUT} strokeWidth={3.2} />
        <path d="M -54 -4 C -64 -58 -32 -88 2 -88 C 40 -88 64 -58 54 -4 Z" fill={d.hair} stroke={OUT} strokeWidth={3} />
      </g>
    ) : (
      <path d="M -56 -2 C -68 -62 -34 -92 4 -90 C 44 -90 68 -62 56 -2 C 52 6 48 4 46 -6 L -46 -6 C -48 4 -52 6 -56 -2 Z" fill={d.hair} stroke={OUT} strokeWidth={3} />
    );

  let hairFront: React.ReactNode = null;
  const hHi = lite(d.hair, 0.22);
  switch (d.hairStyle) {
    case 'comb':
      hairFront = (
        <g>
          <path d="M -53 -6 C -62 -58 -32 -84 6 -82 C 44 -82 62 -56 53 -4 C 48 -30 38 -42 18 -48 C -8 -40 -34 -36 -53 -6 Z" fill={`url(#hair-${uid})`} stroke={OUT} strokeWidth={3} />
          <path d="M 4 -80 C -2 -66 -8 -56 -12 -46 M 20 -78 C 16 -66 10 -56 4 -48" fill="none" stroke={hHi} strokeWidth={2} opacity={0.6} strokeLinecap="round" />
        </g>
      );
      break;
    case 'messy':
      hairFront = (
        <g>
          <path d="M -52 -4 C -62 -50 -44 -72 -30 -78 L -26 -92 L -14 -78 L -6 -96 L 4 -80 L 16 -94 L 22 -78 L 36 -86 L 40 -70 C 60 -60 60 -30 52 -4 C 46 -26 36 -38 16 -44 C -8 -34 -34 -34 -52 -4 Z" fill={`url(#hair-${uid})`} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
        </g>
      );
      break;
    case 'short':
      hairFront = (
        <g stroke={OUT} strokeWidth={3}>
          <path d="M -53 -4 C -62 -56 -34 -80 2 -80 C 42 -80 62 -54 53 -2 C 50 -22 42 -36 24 -42 C -4 -36 -36 -34 -53 -4 Z" fill={`url(#hair-${uid})`} />
          {d.grey && <path d="M -52 -4 C -54 10 -50 16 -47 18 L -44 -6 Z M 52 -4 C 54 10 50 16 47 18 L 44 -6 Z" fill="#b0aba2" />}
          {d.grey && <path d="M -24 -72 C -4 -78 20 -76 34 -66 M -14 -62 C 4 -66 18 -64 28 -58" stroke="#c8c3ba" strokeWidth={2.8} fill="none" opacity={0.75} />}
        </g>
      );
      break;
    case 'bun':
      hairFront = (
        <g>
          <path d="M -52 0 C -58 -52 -32 -78 0 -78 C 32 -78 58 -52 52 0 C 46 -24 30 -40 0 -44 C -30 -40 -46 -24 -52 0 Z" fill={`url(#hair-${uid})`} stroke={OUT} strokeWidth={3} />
          <path d="M 0 -78 L 0 -44" stroke={hHi} strokeWidth={1.8} opacity={0.5} />
        </g>
      );
      break;
    case 'saree':
      hairFront = (
        <g>
          <path d="M -54 8 C -60 -46 -34 -74 0 -74 C 34 -74 60 -46 54 8 C 52 -22 38 -44 0 -46 C -38 -44 -52 -22 -54 8 Z" fill={d.saree} stroke={OUT} strokeWidth={3} />
          <path d="M -50 -4 C -44 -34 -26 -50 0 -52" stroke={d.border} strokeWidth={4} fill="none" opacity={0.9} />
        </g>
      );
      break;
  }

  const nose = hl * 1.1;
  return (
    <g>
      <g transform={`translate(0 ${hairDy * 0.6}) rotate(${hairRot * 0.7} 0 -10)`}>{hairBack}</g>
      <g>
        <ellipse cx={-50 + hl * 0.4} cy={2} rx={8} ry={13} fill={d.skin} stroke={OUT} strokeWidth={3} />
        <ellipse cx={50 + hl * 0.4} cy={2} rx={8} ry={13} fill={d.skinShade} stroke={OUT} strokeWidth={3} />
      </g>
      <path d="M -50 -5 C -50 -45 -28 -62 0 -62 C 28 -62 50 -45 50 -5 C 50 36 28 62 0 64 C -28 62 -50 36 -50 -5 Z" fill={`url(#skin-${uid})`} stroke={OUT} strokeWidth={3.5} />
      <path d="M 50 -5 C 50 36 28 62 0 64 C 22 56 36 30 36 -4 C 36 -30 28 -48 12 -58 C 36 -52 50 -34 50 -5 Z" fill={d.skinShade} opacity={0.42} />
      {d.grey && (
        <g stroke={shade(d.skin, 0.35)} strokeWidth={1.5} fill="none" opacity={0.35} strokeLinecap="round">
          <path d={`M ${-28 + hl * 0.5} 14 q -4 8 -2 16 M ${28 + hl * 0.5} 14 q 4 8 2 16`} />
        </g>
      )}
      <g transform={`translate(0 ${hairDy}) rotate(${hairRot} 0 -10)`}>{hairFront}</g>
      {faceExtras}
      {brow(-1)}
      {brow(1)}
      {eye(-1)}
      {eye(1)}
      <g>
        <path d={`M ${nose + 3} -4 Q ${nose + 9 + lk * 3} 16 ${nose + 5} 23`} stroke={shade(d.skin, 0.4)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.55} />
        <path d={`M ${nose - 8} 23 Q ${nose - 1} 28 ${nose + 8} 23`} stroke={OUT} strokeWidth={2.8} fill="none" strokeLinecap="round" opacity={0.8} />
      </g>
      {d.mustache && (
        <path
          d={`M ${hl - 25} 28 Q ${hl - 10} 19 ${hl} 27 Q ${hl + 10} 19 ${hl + 25} 28 Q ${hl + 10} 34 ${hl} 31 Q ${hl - 10} 34 ${hl - 25} 28 Z`}
          fill={d.grey ? '#6e6a64' : d.hair}
          stroke={OUT}
          strokeWidth={1}
        />
      )}
      {mouthEl}
    </g>
  );
}

/* ------------------------------ PERSON ------------------------------ */
export const Person: React.FC<{ a: ActorSpec; t: number; instanceId?: string }> = ({ a, t, instanceId }) => {
  const d = CHARS[a.id];
  const part = a.part ?? 'all';
  const s = (a.scale ?? 1) * d.height;
  const flip = a.flip ? -1 : 1;
  const y = a.y ?? 930;
  const sit = a.sit ?? 0;
  const seed = a.seed ?? a.id.charCodeAt(0);
  const uid = instanceId ?? a.id;
  const lookL = (a.look ?? 0) * flip;
  const walking = a.walk !== undefined && a.walk !== null;
  const wb = a.walkBlend ?? (walking ? 1 : 0);
  const bw = d.build;
  const ws = 58 * bw;
  const ww = 50 * bw;
  const armW = 33 * Math.sqrt(bw);
  const legW = 50 * Math.sqrt(bw);
  const gest = clamp(a.gest ?? 0, 0, 1);
  const emph = clamp(a.emph ?? 0, 0, 1);
  const vis: Viseme = a.vis ?? {
    open: a.mouth ?? 0,
    wide: 0,
    press: 0,
    teeth: (a.mouth ?? 0) > 0.2 ? 0.7 : 0,
    tongue: 0,
  };

  const e1 = EXPR[a.expr ?? 'neutral'];
  const e2 = EXPR[a.expr2 ?? a.expr ?? 'neutral'];
  const k = a.exprK ?? 0;
  const ep: EP = {
    ba: lerp(e1.ba, e2.ba, k),
    bY: lerp(e1.bY, e2.bY, k),
    eye: lerp(e1.eye, e2.eye, k),
    mc: lerp(e1.mc, e2.mc, k),
    asym: k > 0.5 ? e2.asym : e1.asym,
    lid: lerp(e1.lid, e2.lid, k),
    ls: lerp(e1.ls, e2.ls, k),
    sq: lerp(e1.sq, e2.sq, k),
    wr: lerp(e1.wr, e2.wr, k),
  };

  const cyc = (t * 0.29 + seed * 0.137) % 1;
  const dbl = (t * 0.29 + seed * 0.137 + 0.05) % 1;
  const bl = (c: number) => (c > 0.965 ? Math.sin(((c - 0.965) / 0.035) * Math.PI) : 0);
  const blink = Math.max(bl(cyc), Math.floor(t * 0.29 + seed * 0.137) % 3 === 0 ? bl(dbl) : 0);

  const amp = 1 + gest * 0.7;
  const br = breathWave(t, seed);
  const brLag = breathWave(t - 0.28, seed);
  const breath = (br - 0.5) * 4.4 * amp;
  const wsh = weightShift(t, seed) * (1 - wb);
  const hipX = wsh * 4.5;
  const weight = hipX * 0.55;
  const SLACK = 0;
  const lean = (a.lean ?? 0) - wsh * 1.3;
  const dTilt = a.dTilt ?? 0;
  const dEmph = a.dEmph ?? 0;
  const anti = clamp(a.anti ?? 0, 0, 1);
  const handDrag = -(weight - weightShift(t - 0.2, seed) * 4.5 * 0.55) * (1 - wb);
  const sysc = 1 + emph * 0.009 - anti * 0.006 + (br - 0.5) * 0.004 * amp;
  const sxsc = 1 / sysc;
  const p = a.walk ?? 0;

  const toLocal = (pt: V2): V2 => {
    const qx = ((pt[0] - a.x) / s) * flip;
    const qy = (pt[1] - y - sit) / s - SLACK;
    const r = (-lean * Math.PI) / 180;
    const dx = qx;
    const dy = qy - HIP_Y;
    return [dx * Math.cos(r) - dy * Math.sin(r) - weight, dx * Math.sin(r) + dy * Math.cos(r) + HIP_Y];
  };
  const shY = -482 - br * 3.4 * amp;
  const fShoulder: V2 = [(ws - 10) * (1 + br * 0.02), shY];
  const rShoulder: V2 = [-(ws - 10) * (1 + br * 0.02), shY];

  const lift = clamp(gest * 2.4 - 0.25, 0, 1);
  const beat = 0.5 + 0.5 * Math.sin(t * 2.7 + seed);
  const beat2 = 0.5 + 0.5 * Math.sin(t * 2.1 + seed + 2);
  const swing = walking ? Math.sin(p) : 0;
  const talkingGesture = !walking && lift > 0.02;
  let idleF: V2 = [
    ws + 12 + sway(t, 2.5, 3.1, seed) + handDrag,
    -225 + sway(t, 2, 2.7, seed) - brLag * 2.6,
  ];
  let idleR: V2 = [
    -(ws + 12) + sway(t, 2.5, 3.3, seed + 1) + handDrag,
    -225 + sway(t, 2, 2.9, seed + 2) - brLag * 2.6,
  ];
  if (talkingGesture) {
    const arm = (sd: 1 | -1, amt: number, bt: number): V2 => {
      const al = ((20 + 7 * Math.sin(t * 1.3 + seed + sd)) * Math.PI) / 180;
      const ex = sd * (ws - 10) + sd * Math.sin(al) * UP;
      const ey = shY + Math.cos(al) * UP;
      const bdeg = 14 + amt * (36 + 70 * bt);
      const be = (bdeg * Math.PI) / 180;
      const inward = smooth((bdeg - 40) / 60);
      return [ex + sd * Math.sin(be) * LO * (0.98 - 0.55 * inward), ey + Math.cos(be) * LO * 0.98];
    };
    idleF = arm(1, clamp(lift + emph * 0.25 + anti * 0.15), beat);
    idleR = arm(-1, lift * lift * 0.55, beat2);
  }
  if (walking) {
    const wf: V2 = [ws + 14 - swing * 52, -240 + Math.abs(swing) * -14];
    const wr: V2 = [-(ws + 14) + swing * 52 * 0.9, -240 + Math.abs(swing) * -14];
    idleF = [lerp(idleF[0], wf[0], wb), lerp(idleF[1], wf[1], wb)];
    idleR = [lerp(idleR[0], wr[0], wb), lerp(idleR[1], wr[1], wb)];
  }
  const jit = (n: number): V2 => [sway(t, 1.4, 2.3, seed + n), sway(t, 1.4, 1.9, seed + n + 4)];
  const jf = jit(1);
  const jr = jit(2);
  const hfL = a.hf ? toLocal(a.hf) : idleF;
  const hrL = a.hr ? toLocal(a.hr) : idleR;
  const hf: V2 = a.hf ? [hfL[0] + jf[0] * 0.35, hfL[1] + jf[1] * 0.35] : hfL;
  const hr: V2 = a.hr ? [hrL[0] + jr[0] * 0.35, hrL[1] + jr[1] * 0.35] : hrL;

  const flatF = !!a.hf && a.hf[1] > 585 && a.hf[1] < 668;
  const flatR = !!a.hr && a.hr[1] > 585 && a.hr[1] < 668;
  const raised = (v: V2) => v[1] < -330;
  const curlF = flatF ? 0.35 : raised(hf) || talkingGesture ? 0.15 + (1 - lift) * 0.3 : 0.85;
  const curlR = flatR ? 0.35 : raised(hr) ? 0.2 : talkingGesture ? 0.45 : 0.85;

  const stride = 56;
  const phF = Math.sin(p);
  const drop = sit / s; // seated: upper body lowered by `sit` world px, feet stay planted
  const seat = clamp(drop / 110);
  const lf0: V2 = [lerp(26, 18 + stride * phF * 0.9, wb), lerp(0, -34 * Math.max(0, Math.cos(p)), wb)];
  const rf0: V2 = [lerp(-26, -18 - stride * phF * 0.9, wb), lerp(0, -34 * Math.max(0, -Math.cos(p)), wb)];
  const lf: V2 = [lerp(lf0[0], 34 + 92 * seat, seat), lerp(lf0[1], 0, seat)];
  const rf: V2 = [lerp(rf0[0], -10 + 80 * seat, seat), lerp(rf0[1], 0, seat)];
  const hipDrop = drop;
  const bob = lerp(breath * 0.15, -7 * Math.abs(Math.sin(p)), wb);
  const footRot = (ph: number, c: number) => wb * (c > 0 ? -9 * c : 16 * Math.max(0, -ph));
  const dirF: 1 | -1 = 1;
  const dirR: 1 | -1 = wb > 0.35 || seat > 0.3 ? 1 : -1;
  const hipSway = Math.sin(p) * 3 * wb;
  const opacity = a.op ?? 1;
  const torsoPath = d.salwar
    ? `M ${-ws} -486 Q ${-ws - 4} -360 ${-ww - 10} -170 L ${ww + 10} -170 Q ${ws + 4} -360 ${ws} -486 Q ${ws * 0.55} -510 18 -514 L -18 -514 Q ${-ws * 0.55} -510 ${-ws} -486 Z`
    : `M ${-ws} -486 Q ${-ws - 4} -380 ${-ww} -272 L ${ww} -272 Q ${ws + 4} -380 ${ws} -486 Q ${ws * 0.55} -510 18 -514 L -18 -514 Q ${-ws * 0.55} -510 ${-ws} -486 Z`;
  const cid = `clip-${uid}`;
  const headTilt =
    (a.tilt ?? 0) * flip -
    lean * 0.5 -
    dTilt * 0.9 +
    wsh * 0.7 +
    sway(t, 0.8, 5, seed) +
    sway(t, 0.35, 2.3, seed + 5) +
    Math.sin(p * 2) * 0.8 * wb;
  const hairRot = clamp(-dTilt * 2.6 + sway(t, 0.7, 2.6, seed + 3), -7, 7);
  const hairDy = clamp(-dEmph * 9, -4, 4);
  const headDy = -590 - br * 3.6 * amp + 1.8 + Math.cos(p * 2) * 2 * wb + emph * 4.5 - anti * 3;

  const mask = a.armsMask ?? { front: true, rear: true };
  const rearArm = (
    <Arm
      sx={rShoulder[0]}
      sy={rShoulder[1]}
      tx={hr[0]}
      ty={hr[1]}
      side={-1}
      w={armW}
      d={d}
      front={false}
      flat={flatR}
      curl={curlR}
      ruler={a.ruler}
    />
  );
  const frontArm = (
    <Arm
      sx={fShoulder[0]}
      sy={fShoulder[1]}
      tx={hf[0]}
      ty={hf[1]}
      side={1}
      w={armW}
      d={d}
      front
      flat={flatF}
      curl={curlF}
      brush={a.brush}
      brushPaint={a.brushPaint}
      paper={a.paper}
      notebook={a.notebook}
      phone={a.phone}
    />
  );

  const defs = (
    <defs>
      <radialGradient id={`skin-${uid}`} cx="0.36" cy="0.34" r="0.85">
        <stop offset="0" stopColor={lite(d.skin, 0.14)} />
        <stop offset="0.55" stopColor={d.skin} />
        <stop offset="1" stopColor={mixHex(d.skin, d.skinShade, 0.9)} />
      </radialGradient>
      <radialGradient id={`iris-${uid}`} cx="0.5" cy="0.4" r="0.7">
        <stop offset="0" stopColor={lite(d.iris, 0.25)} />
        <stop offset="1" stopColor={d.iris} />
      </radialGradient>
      <linearGradient id={`hair-${uid}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={lite(d.hair, 0.12)} />
        <stop offset="1" stopColor={d.hair} />
      </linearGradient>
      <linearGradient id={`shirt-${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={lite(d.shirt, 0.08)} />
        <stop offset="0.55" stopColor={d.shirt} />
        <stop offset="1" stopColor={shade(d.shirt, 0.3)} />
      </linearGradient>
    </defs>
  );

  const torso = (
    <g>
      <path d={torsoPath} fill={`url(#shirt-${uid})`} stroke={OUT} strokeWidth={3.8} strokeLinejoin="round" />
      <clipPath id={cid}>
        <path d={torsoPath} />
      </clipPath>
      <g clipPath={`url(#${cid})`}>
        <path
          d={`M ${ws * 0.3} -520 L ${ws + 20} -520 L ${ws + 20} -160 L ${ww * 0.4} -160 Q ${ws * 0.55} -380 ${ws * 0.3} -520 Z`}
          fill="#000"
          opacity={0.16}
        />
        <path
          d={`M ${-ws * 0.7} -440 q ${ws * 0.5} 16 ${ws * 1.4} 0 M ${-ww * 0.8} -330 q ${ww * 0.8} 14 ${ww * 1.6} -2`}
          stroke={shade(d.shirt, 0.35)}
          strokeWidth={2.4}
          fill="none"
          opacity={0.4}
        />
        {!d.saree && !d.salwar && (
          <>
            <path d="M 0 -500 L 0 -272" stroke={OUT} strokeWidth={2.4} opacity={0.45} />
            {[-440, -385, -330].map((yy) => (
              <circle key={yy} cx={0} cy={yy} r={3.2} fill={lite(d.shirt, 0.25)} stroke={OUT} strokeWidth={1.4} />
            ))}
            <rect
              x={ws * 0.28}
              y={-440}
              width={ws * 0.48}
              height={ws * 0.48}
              rx={4}
              fill="none"
              stroke={shade(d.shirt, 0.4)}
              strokeWidth={2}
              opacity={0.55}
            />
          </>
        )}
        {/* Tania's dupatta drape across chest & shoulder */}
        {d.salwar && d.dupatta && (
          <g>
            <path
              d={`M ${-ws + 6} -504 Q 0 -410 ${ws - 6} -504 L ${ws - 14} -446 Q 0 -355 ${-ws + 14} -446 Z`}
              fill={d.dupatta}
              stroke={OUT}
              strokeWidth={2.5}
            />
            <path
              d={`M ${-ws + 10} -482 Q 0 -392 ${ws - 10} -482`}
              stroke={shade(d.dupatta, 0.3)}
              strokeWidth={2}
              fill="none"
              opacity={0.55}
            />
          </g>
        )}
        {/* Schoolbag strap for K1/K2 */}
        {d.bag && (
          <path d={`M ${-ws * 0.65} -500 L ${ww * 0.7} -280`} stroke="#382d24" strokeWidth={11} strokeLinecap="round" />
        )}
        {/* Gamcha on shoulder for V */}
        {d.gamcha && (
          <path
            d={`M ${-ws * 0.75} -504 L ${-ws * 0.35} -504 L ${-ws * 0.42} -340 L ${-ws * 0.8} -340 Z`}
            fill={d.gamcha}
            stroke={OUT}
            strokeWidth={2.4}
          />
        )}
        {d.saree && (
          <g>
            <path
              d={`M ${-ws} -496 L ${-ws + 30} -496 L ${ws + 10} -300 L ${ws - 30} -270 L ${ws + 10} -270 L ${ws + 10} -420 Z`}
              fill={d.saree}
            />
            <path d={`M ${-ws + 26} -496 L ${ws + 10} -296`} stroke={d.border} strokeWidth={9} />
          </g>
        )}
      </g>
      {!d.saree && !d.salwar && !d.lungi && (
        <g>
          <rect x={-ww + 1} y={-288} width={(ww - 1) * 2} height={13} rx={3} fill={d.belt} stroke={OUT} strokeWidth={2.4} />
          <rect x={-8} y={-290} width={16} height={17} rx={3} fill="#c9a24a" stroke={OUT} strokeWidth={2} />
        </g>
      )}
      <g>
        <path d="M -17 -528 L -19 -496 Q 0 -478 19 -496 L 17 -528 Z" fill={d.skinShade} stroke={OUT} strokeWidth={3} />
      </g>
      {!d.saree && !d.salwar && (
        <path
          d="M -26 -502 L 0 -466 L 26 -502 L 14 -510 L 0 -492 L -14 -510 Z"
          fill={lite(d.shirt, 0.14)}
          stroke={OUT}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      )}
    </g>
  );

  const head = (
    <g transform={`translate(${lookL * 6} ${headDy}) rotate(${headTilt + lookL * 1.2} 0 80)`}>
      <Head
        d={d}
        ep={ep}
        vis={vis}
        look={lookL}
        lookY={a.lookY ?? 0}
        blink={blink}
        uid={uid}
        t={t}
        seed={seed}
        emph={emph}
        hairRot={hairRot}
        hairDy={hairDy}
      />
    </g>
  );

  const legs = d.saree ? (
    <g>
      <path
        d={`M ${-ww} -280 C ${-ww - 8} -150 ${-82 + sway(t, 2, 3, seed)} -60 ${-84 + Math.sin(p) * 18 * wb} -6 L ${84 + Math.sin(p) * 18 * wb} -6 C ${82} -60 ${ww + 8} -150 ${ww} -280 Z`}
        fill={d.saree}
        stroke={OUT}
        strokeWidth={3.5}
      />
      <path d={`M ${-84 + Math.sin(p) * 18 * wb} -6 L ${84 + Math.sin(p) * 18 * wb} -6 L ${82} -30 L ${-82} -30 Z`} fill={d.border} opacity={0.9} />
      <ellipse cx={-30 + Math.sin(p) * 14 * wb} cy={-4} rx={26} ry={9} fill={d.shoes} />
      <ellipse cx={34 - Math.sin(p) * 14 * wb} cy={-4} rx={26} ry={9} fill={d.shoes} />
    </g>
  ) : d.lungi ? (
    /* Checked Bengali Lungi with woven grid pattern, waist knot, and sandals */
    <g>
      <Leg
        hx0={-22 + hipX}
        hy0={-276 + SLACK + hipDrop}
        tx={rf[0]}
        ty={rf[1] - ANKLE}
        w={legW * 0.85}
        pants={d.pants}
        shoes={d.shoes}
        dir={dirR}
        kneeDir={seat > 0.3 ? -1 : undefined}
        rot={footRot(-phF, -Math.cos(p))}
        front={false}
        bareAnkle={d.skin}
      />
      <Leg
        hx0={22 + hipX}
        hy0={-276 + SLACK + hipDrop}
        tx={lf[0]}
        ty={lf[1] - ANKLE}
        w={legW * 0.85}
        pants={d.pants}
        shoes={d.shoes}
        dir={dirF}
        kneeDir={seat > 0.3 ? -1 : undefined}
        rot={footRot(phF, Math.cos(p))}
        front
        bareAnkle={d.skin}
      />
      {/* Lungi wrap skirt down to lower calf (seated: drapes over the thighs to below the knee) */}
      {seat > 0.3 ? (
        <g>
          {(() => {
            const k = ik(22 + hipX, -276 + SLACK + hipDrop, lf[0], lf[1] - ANKLE, LEG1, LEG2, -1);
            const w0 = -284 + hipDrop;
            return (
              <>
                <path
                  d={`M ${-ww - 2 + hipX} ${w0} L ${ww + 2 + hipX} ${w0} C ${ww + 30} ${w0 + 10} ${k.ex + 30} ${k.ey - 34} ${k.ex + 34} ${k.ey + 6} L ${k.ex + 26} ${k.ey + 78} L ${k.ex - 56} ${k.ey + 84} C ${-30} ${k.ey + 60} ${-ww - 6} ${w0 + 80} ${-ww - 2 + hipX} ${w0} Z`}
                  fill={d.pants}
                  stroke={OUT}
                  strokeWidth={3.5}
                />
                <g stroke={d.lungiCheck ?? '#183024'} strokeWidth={3} opacity={0.5}>
                  <line x1={-ww + 4} y1={w0 + 40} x2={k.ex + 20} y2={k.ey - 6} />
                  <line x1={-ww} y1={w0 + 80} x2={k.ex + 24} y2={k.ey + 34} />
                  <line x1={0} y1={w0 + 4} x2={k.ex - 20} y2={k.ey + 80} />
                </g>
                <path
                  d={`M ${-ww + hipX} ${w0 - 4} Q 0 ${w0 + 10} ${ww + hipX} ${w0 - 4} L ${ww + hipX} ${w0 + 16} Q 0 ${w0 + 28} ${-ww + hipX} ${w0 + 16} Z`}
                  fill={lite(d.pants, 0.1)}
                  stroke={OUT}
                  strokeWidth={3}
                />
              </>
            );
          })()}
        </g>
      ) : (
      <g>
        <path
          d={`M ${-ww - 2 + hipX} -284 C ${-ww - 10} -180 ${-66 + Math.sin(p) * 18 * wb} -95 ${-64 + Math.sin(p) * 22 * wb} -48 L ${66 - Math.sin(p) * 22 * wb} -48 C ${68 - Math.sin(p) * 18 * wb} -95 ${ww + 10} -180 ${ww + 2 + hipX} -284 Z`}
          fill={d.pants}
          stroke={OUT}
          strokeWidth={3.5}
        />
        {/* Checked lungi weave stripes */}
        <g stroke={d.lungiCheck ?? '#183024'} strokeWidth={3} opacity={0.55}>
          <line x1={-ww + 4} y1={-240} x2={ww - 4} y2={-240} />
          <line x1={-ww - 2} y1={-195} x2={ww + 2} y2={-195} />
          <line x1={-56} y1={-150} x2={56} y2={-150} />
          <line x1={-58} y1={-105} x2={58} y2={-105} />
          <line x1={-60} y1={-65} x2={60} y2={-65} />
          <line x1={-28} y1={-280} x2={-34} y2={-50} />
          <line x1={0} y1={-280} x2={0} y2={-50} />
          <line x1={28} y1={-280} x2={34} y2={-50} />
        </g>
        {/* Waist knot / fold of lungi */}
        <path
          d={`M ${-ww + hipX} -288 Q 0 -274 ${ww + hipX} -288 L ${ww + hipX} -268 Q 0 -256 ${-ww + hipX} -268 Z`}
          fill={lite(d.pants, 0.1)}
          stroke={OUT}
          strokeWidth={3}
        />
      </g>
      )}
    </g>
  ) : (
    <g>
      <Leg
        hx0={-22 + hipX}
        hy0={-276 + SLACK + hipDrop + Math.max(0, wsh) * 0.8}
        tx={rf[0]}
        ty={rf[1] - ANKLE}
        w={legW}
        pants={d.pants}
        shoes={d.shoes}
        dir={dirR}
        kneeDir={seat > 0.3 ? -1 : undefined}
        rot={footRot(-phF, -Math.cos(p))}
        front={false}
      />
      <Leg
        hx0={22 + hipX}
        hy0={-276 + SLACK + hipDrop + Math.max(0, -wsh) * 0.8}
        tx={lf[0]}
        ty={lf[1] - ANKLE}
        w={legW}
        pants={d.pants}
        shoes={d.shoes}
        dir={dirF}
        kneeDir={seat > 0.3 ? -1 : undefined}
        rot={footRot(phF, Math.cos(p))}
        front
      />
      <rect x={-ww + 2 + hipX} y={-300 + SLACK + hipDrop} width={(ww - 2) * 2} height={46} rx={14} fill={d.pants} stroke={OUT} strokeWidth={3.5} />
    </g>
  );

  const lightDir = a.light ?? -1;
  const shadow = (
    <g>
      <defs>
        <radialGradient id={`sh-${uid}`}>
          <stop offset="0" stopColor="#0a0705" stopOpacity={0.58} />
          <stop offset="0.55" stopColor="#0a0705" stopOpacity={0.26} />
          <stop offset="1" stopColor="#0a0705" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={-lightDir * 46} cy={8} rx={145 * bw} ry={18} fill={`url(#sh-${uid})`} opacity={0.72} />
      <ellipse cx={0} cy={5} rx={92 * bw} ry={11} fill={`url(#sh-${uid})`} />
      <ellipse cx={-26} cy={3} rx={28} ry={5.5} fill="#000" opacity={0.35} />
      <ellipse cx={26} cy={3} rx={28} ry={5.5} fill="#000" opacity={0.35} />
    </g>
  );

  return (
    <g transform={`translate(${a.x} ${y}) scale(${flip * s} ${s})`} opacity={opacity}>
      {part !== 'arms' && defs}
      <g transform={`translate(0 ${bob})`}>
        {part !== 'arms' && !a.noShadow && shadow}
        {part !== 'arms' && <g transform={`translate(${hipSway} 0)`}>{legs}</g>}
        <g
          transform={`translate(0 ${SLACK + hipDrop}) translate(0 ${HIP_Y}) scale(${sxsc} ${sysc}) translate(0 ${-HIP_Y}) rotate(${lean} 0 ${HIP_Y})`}
        >
          <g transform={`translate(${weight} 0)`}>
            {part === 'arms' ? (
              <>
                {mask.rear && rearArm}
                {mask.front && frontArm}
              </>
            ) : (
              <>
                {(part === 'all' || !mask.rear) && rearArm}
                <g transform={`translate(0 -272) scale(${1 + br * 0.02 * amp} ${1 + br * 0.011 * amp}) translate(0 272)`}>
                  {torso}
                </g>
                {head}
                {(part === 'all' || !mask.front) && frontArm}
              </>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};
