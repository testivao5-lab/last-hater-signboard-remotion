import React from 'react';
import { HEIGHT, WIDTH } from '../lib/story';
import { hash1 } from '../lib/life';
import { clamp } from '../lib/anim';
import type { Pal } from './palette';

export interface LightRig {
  kind: 'workshop' | 'bazaar' | 'night' | 'bookshop';
  key: string;
  fill: string;
  dir: number; // -1 = key from left, +1 = from right
  sx: number;
  sy: number;
  angle: number;
  warm: boolean;
  strength: number;
}

export function rigFor(bg: string, pal: Pal, dusk?: boolean): LightRig {
  if (bg === 'courtyard') {
    return {
      kind: 'night',
      key: '#ffcf86',
      fill: '#4a6294',
      dir: 1,
      sx: 1520,
      sy: 260,
      angle: 128,
      warm: true,
      strength: 1.0,
    };
  }
  if (bg === 'bazaar') {
    return {
      kind: 'bazaar',
      key: dusk ? '#ffc97a' : '#ffe6b0',
      fill: '#5c7285',
      dir: -1,
      sx: 280,
      sy: 60,
      angle: dusk ? 52 : 64,
      warm: true,
      strength: dusk ? 1.08 : 0.96,
    };
  }
  if (bg === 'bookshop') {
    return {
      kind: 'bookshop',
      key: '#ffe3a8',
      fill: '#6e5746',
      dir: -1,
      sx: 380,
      sy: 90,
      angle: 68,
      warm: true,
      strength: 1.0,
    };
  }
  const warm = parseInt(pal.tint.slice(1, 3), 16) >= parseInt(pal.tint.slice(5, 7), 16);
  return {
    kind: 'workshop',
    key: warm ? '#ffe0a3' : '#e8f4ed',
    fill: warm ? '#6e4e3a' : '#4d6870',
    dir: -1,
    sx: 240,
    sy: 40,
    angle: 64,
    warm,
    strength: 0.98,
  };
}

export const RimDefs: React.FC<{ id: string; rig: LightRig }> = ({ id, rig }) => (
  <defs>
    <filter id={`rim${id}`} x="-8%" y="-4%" width="116%" height="108%" colorInterpolationFilters="sRGB">
      <feOffset in="SourceAlpha" dx={-rig.dir * 5} dy={4} result="o" />
      <feComposite in="SourceAlpha" in2="o" operator="out" result="edge" />
      <feGaussianBlur in="edge" stdDeviation="1.6" result="eb" />
      <feFlood floodColor={rig.key} floodOpacity={0.5 * rig.strength} result="fl" />
      <feComposite in="fl" in2="eb" operator="in" result="rim" />
      <feComposite in="rim" in2="SourceAlpha" operator="in" result="rimIn" />
      <feOffset in="SourceAlpha" dx={rig.dir * 4} dy={0} result="o2" />
      <feComposite in="SourceAlpha" in2="o2" operator="out" result="edge2" />
      <feGaussianBlur in="edge2" stdDeviation="2" result="eb2" />
      <feFlood floodColor={rig.fill} floodOpacity={0.38} result="fl2" />
      <feComposite in="fl2" in2="eb2" operator="in" result="bounce" />
      <feComposite in="bounce" in2="SourceAlpha" operator="in" result="bounceIn" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="bounceIn" />
        <feMergeNode in="rimIn" />
      </feMerge>
    </filter>
  </defs>
);

export const TextureDefs: React.FC = () => (
  <defs>
    <filter id="paper" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.011 0.014" numOctaves="3" seed="7" result="n" />
      <feDiffuseLighting in="n" lightingColor="#fff" surfaceScale="2.2" diffuseConstant="1.05" result="lit">
        <feDistantLight azimuth="235" elevation="58" />
      </feDiffuseLighting>
    </filter>
  </defs>
);

export const Texture: React.FC = () => (
  <g style={{ mixBlendMode: 'soft-light' }} opacity={0.1} pointerEvents="none">
    <rect width={WIDTH} height={HEIGHT} filter="url(#paper)" />
  </g>
);

/** Where the key light physically comes from, in WORLD coordinates (moves with the camera). */
export type Emitter =
  | { kind: 'aperture'; x0: number; y0: number; x1: number; y1: number; ang: number; len: number } // doorway: light enters through it
  | { kind: 'sun'; x: number; y: number; ang: number } // off-frame sun (outdoors)
  | { kind: 'window'; x0: number; y0: number; x1: number; y1: number; poolX: number; poolY: number; poolRx: number }; // lit window at night

export function emitterFor(rig: LightRig): Emitter {
  switch (rig.kind) {
    case 'workshop':
      return { kind: 'aperture', x0: 100, y0: 140, x1: 450, y1: 742, ang: 24, len: 980 };
    case 'bookshop':
      return { kind: 'aperture', x0: 114, y0: 140, x1: 446, y1: 732, ang: 24, len: 940 };
    case 'night':
      return { kind: 'window', x0: 1465, y0: 365, x1: 1575, y1: 490, poolX: 1520, poolY: 700, poolRx: 190 };
    default:
      return { kind: 'sun', x: -260, y: -420, ang: rig.angle };
  }
}

/** Light shafts / glow drawn inside the camera transform so the source never drifts with framing. */
export const WorldLight: React.FC<{ id: number; t: number; rig: LightRig }> = ({ id, t, rig }) => {
  const e = emitterFor(rig);
  const key = rig.key;
  const flick = (k: number) => 0.88 + 0.12 * Math.sin(t * (0.45 + k * 0.15) + k * 2.1);
  if (e.kind === 'aperture') {
    const a = (e.ang * Math.PI) / 180;
    const vx = Math.cos(a) * e.len;
    const vy = Math.sin(a) * e.len;
    // hull of the doorway rectangle swept along the light direction
    const pts = [
      [e.x0, e.y0],
      [e.x1, e.y0],
      [e.x1 + vx, e.y0 + vy],
      [e.x1 + vx, e.y1 + vy],
      [e.x0 + vx, e.y1 + vy],
      [e.x0, e.y1],
    ]
      .map((p) => p.join(','))
      .join(' ');
    // floor patch: the doorway projected onto the floor plane in front of it
    const fy = e.y1 + 4;
    const patch = `${e.x0 + 30},${fy} ${e.x1},${fy} ${e.x1 + 420},${fy + 150} ${e.x0 + 300},${fy + 150}`;
    return (
      <g style={{ mixBlendMode: 'screen' }} pointerEvents="none">
        <defs>
          <linearGradient id={`shaft${id}`} gradientUnits="userSpaceOnUse" x1={(e.x0 + e.x1) / 2} y1={(e.y0 + e.y1) / 2} x2={(e.x0 + e.x1) / 2 + vx} y2={(e.y0 + e.y1) / 2 + vy}>
            <stop offset="0" stopColor={key} stopOpacity={0.55} />
            <stop offset="0.5" stopColor={key} stopOpacity={0.16} />
            <stop offset="1" stopColor={key} stopOpacity={0} />
          </linearGradient>
          <linearGradient id={`patch${id}`} gradientUnits="userSpaceOnUse" x1={e.x0} y1={fy} x2={e.x1 + 300} y2={fy + 150}>
            <stop offset="0" stopColor={key} stopOpacity={0.5} />
            <stop offset="1" stopColor={key} stopOpacity={0} />
          </linearGradient>
          <radialGradient id={`glow${id}`}>
            <stop offset="0" stopColor={key} stopOpacity={0.5} />
            <stop offset="1" stopColor={key} stopOpacity={0} />
          </radialGradient>
        </defs>
        <polygon points={pts} fill={`url(#shaft${id})`} opacity={0.2 * flick(1) * rig.strength} />
        <polygon points={patch} fill={`url(#patch${id})`} opacity={0.35 * rig.strength} />
        <ellipse cx={(e.x0 + e.x1) / 2} cy={(e.y0 + e.y1) / 2} rx={(e.x1 - e.x0) * 0.9} ry={(e.y1 - e.y0) * 0.62} fill={`url(#glow${id})`} opacity={0.35 * rig.strength} />
      </g>
    );
  }
  if (e.kind === 'window') {
    const cx = (e.x0 + e.x1) / 2;
    const beam = `${e.x0 + 6},${e.y1} ${e.x1 - 6},${e.y1} ${e.poolX + e.poolRx * 0.85},${e.poolY} ${e.poolX - e.poolRx * 0.85},${e.poolY}`;
    return (
      <g style={{ mixBlendMode: 'screen' }} pointerEvents="none">
        <defs>
          <linearGradient id={`wbeam${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={key} stopOpacity={0.4} />
            <stop offset="1" stopColor={key} stopOpacity={0.04} />
          </linearGradient>
          <radialGradient id={`wpool${id}`}>
            <stop offset="0" stopColor={key} stopOpacity={0.55} />
            <stop offset="1" stopColor={key} stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`wglow${id}`}>
            <stop offset="0" stopColor="#fff2cf" stopOpacity={0.6} />
            <stop offset="0.3" stopColor={key} stopOpacity={0.3} />
            <stop offset="1" stopColor={key} stopOpacity={0} />
          </radialGradient>
        </defs>
        <polygon points={beam} fill={`url(#wbeam${id})`} opacity={0.32 * flick(2)} />
        <ellipse cx={e.poolX} cy={e.poolY} rx={e.poolRx} ry={e.poolRx * 0.12} fill={`url(#wpool${id})`} opacity={0.75} />
        <ellipse cx={cx} cy={(e.y0 + e.y1) / 2} rx={170} ry={150} fill={`url(#wglow${id})`} opacity={0.55 * flick(3)} />
      </g>
    );
  }
  // sun: soft crepuscular rays from a fixed off-frame sun position (top-left, behind the tree)
  const a0 = (e.ang * Math.PI) / 180;
  const beams = [
    { off: -9, w: 120, o: 0.14 },
    { off: -3, w: 80, o: 0.18 },
    { off: 4, w: 150, o: 0.12 },
    { off: 10, w: 75, o: 0.14 },
  ];
  const len = 2600;
  const poly = (b: { off: number; w: number }) => {
    const ang = a0 + (b.off * Math.PI) / 180;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const nx = -dy;
    const ny = dx;
    const w0 = b.w * 0.2;
    const w1 = b.w * 2.4;
    return `${e.x + nx * w0},${e.y + ny * w0} ${e.x + dx * len + nx * w1},${e.y + dy * len + ny * w1} ${e.x + dx * len - nx * w1},${e.y + dy * len - ny * w1} ${e.x - nx * w0},${e.y - ny * w0}`;
  };
  return (
    <g style={{ mixBlendMode: 'screen' }} pointerEvents="none">
      <defs>
        <linearGradient id={`sun${id}`} gradientUnits="userSpaceOnUse" x1={e.x} y1={e.y} x2={e.x + Math.cos(a0) * len} y2={e.y + Math.sin(a0) * len}>
          <stop offset="0" stopColor={key} stopOpacity={0.8} />
          <stop offset="0.35" stopColor={key} stopOpacity={0.3} />
          <stop offset="0.8" stopColor={key} stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`sung${id}`}>
          <stop offset="0" stopColor="#fff" stopOpacity={0.8} />
          <stop offset="0.25" stopColor={key} stopOpacity={0.45} />
          <stop offset="1" stopColor={key} stopOpacity={0} />
        </radialGradient>
      </defs>
      {beams.map((b, i) => (
        <polygon key={i} points={poly(b)} fill={`url(#sun${id})`} opacity={b.o * 0.5 * flick(i) * rig.strength} />
      ))}
      <circle cx={e.x} cy={e.y} r={900} fill={`url(#sung${id})`} opacity={0.22 * rig.strength} />
    </g>
  );
};

/** screen-space atmosphere: haze band + floating dust (no directional beams here) */
export const LightLayer: React.FC<{ id: number; t: number; rig: LightRig; hazeOp?: number }> = ({ id, t, rig, hazeOp = 0.04 }) => {
  const dust = Array.from({ length: 28 }).map((_, i) => {
    const layer = i % 3;
    const sp = 2.5 + layer * 4;
    const x0 = hash1(i * 3.1 + id) * WIDTH;
    const y0 = hash1(i * 7.7 + id) * HEIGHT;
    const x = (x0 + t * sp * (0.5 + hash1(i)) + Math.sin(t * 0.35 + i) * 20 + WIDTH * 4) % WIDTH;
    const y = (y0 - t * (1.5 + layer * 2) + Math.sin(t * 0.5 + i * 1.7) * 12 + HEIGHT * 400) % HEIGHT;
    return { x, y, r: 1.2 + layer * 1.1, o: 0.08 + (layer === 1 ? 0.12 : 0.06) };
  });
  return (
    <g style={{ mixBlendMode: 'screen' }} pointerEvents="none">
      <defs>
        <linearGradient id={`haze${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.2" stopColor="#e8efe8" stopOpacity={0} />
          <stop offset="0.62" stopColor="#e8efe8" stopOpacity={hazeOp} />
          <stop offset="0.95" stopColor="#e8efe8" stopOpacity={0} />
        </linearGradient>
      </defs>
      {hazeOp > 0.05 && <rect width={WIDTH} height={HEIGHT} fill={`url(#haze${id})`} />}
      {dust.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={rig.kind === 'night' ? '#ffe999' : '#fff4d8'} opacity={clamp(d.o, 0, 0.6) * 0.8} />
      ))}
    </g>
  );
};

export const ShadeLayer: React.FC<{ id: number; rig: LightRig; t: number }> = ({ id, rig, t }) => (
  <g pointerEvents="none">
    <defs>
      <linearGradient id={`top${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#05060d" stopOpacity={rig.kind === 'bazaar' ? 0.14 : 0.44} />
        <stop offset="0.28" stopColor="#05060d" stopOpacity={0} />
      </linearGradient>
      <linearGradient id={`bot${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.65" stopColor="#0a0605" stopOpacity={0} />
        <stop offset="1" stopColor="#0a0605" stopOpacity={0.42} />
      </linearGradient>
      <linearGradient id={`side${id}`} x1={rig.dir < 0 ? 1 : 0} y1="0" x2={rig.dir < 0 ? 0 : 1} y2="0">
        <stop offset="0" stopColor={rig.fill} stopOpacity={0.3} />
        <stop offset="0.45" stopColor={rig.fill} stopOpacity={0} />
      </linearGradient>
    </defs>
    <g style={{ mixBlendMode: 'multiply' }}>
      <rect width={WIDTH} height={HEIGHT} fill={`url(#top${id})`} />
      <rect width={WIDTH} height={HEIGHT} fill={`url(#bot${id})`} />
      <rect width={WIDTH} height={HEIGHT} fill={`url(#side${id})`} />
    </g>
    <rect width={WIDTH} height={HEIGHT} fill={rig.key} opacity={0.015 + 0.005 * Math.sin(t)} style={{ mixBlendMode: 'soft-light' }} />
  </g>
);
