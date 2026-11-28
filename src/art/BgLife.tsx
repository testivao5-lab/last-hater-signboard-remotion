// Living-background layer (Illusion-of-Life Bible §11): purposeful, low-density ambient life.
// Everything is deterministic (pure function of time) and kept quieter than the main action.
import React from 'react';
import { Person, CharId } from './Person';
import { clamp } from '../lib/anim';

const OUT = '#2b1d17';

/** small flock of birds crossing the sky with flapping wings */
export const Birds: React.FC<{ t: number; seed?: number; y?: number; count?: number; period?: number; op?: number }> = ({
  t,
  seed = 0,
  y = 150,
  count = 3,
  period = 26,
  op = 0.75,
}) => {
  const birds = Array.from({ length: count }).map((_, i) => {
    const ph = ((t + seed * 7 + i * 0.9) / period) % 1;
    const x = -120 + ph * 2200 + i * 38;
    const yy = y + Math.sin(ph * 6 + i) * 22 + i * 16;
    const flap = Math.sin((t + i * 0.37) * 11);
    const s = 1 - i * 0.12;
    return { x, yy, flap, s };
  });
  return (
    <g opacity={op} pointerEvents="none">
      {birds.map((b, i) => (
        <path
          key={i}
          transform={`translate(${b.x} ${b.yy}) scale(${b.s})`}
          d={`M -14 ${-b.flap * 8} Q -6 ${-2 - b.flap * 3} 0 0 Q 6 ${-2 - b.flap * 3} 14 ${-b.flap * 8}`}
          stroke="#3a3530"
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />
      ))}
    </g>
  );
};

/** a far-background villager walking across the lane (loops with long off-screen gaps) */
export const Walker: React.FC<{
  t: number;
  id: CharId;
  y?: number;
  scale?: number;
  speed?: number; // px per second
  period?: number; // seconds per loop
  offset?: number;
  dir?: 1 | -1;
  seed?: number;
  op?: number;
  extra?: Partial<React.ComponentProps<typeof Person>['a']>;
}> = ({ t, id, y = 720, scale = 0.42, speed = 70, period = 40, offset = 0, dir = 1, seed = 11, op = 0.92, extra }) => {
  const span = 2300;
  const tl = (((t + offset) % period) + period) % period;
  const dist = tl * speed;
  if (dist > span) return null;
  const x = dir === 1 ? -180 + dist : 2100 - dist;
  return (
    <Person
      a={{
        id,
        x,
        y,
        scale,
        flip: dir === -1,
        walk: dist / (46 * scale),
        walkBlend: 1,
        expr: 'neutral',
        look: 0.5 * dir,
        seed,
        op,
        ...extra,
      }}
      t={t}
      instanceId={`walker-${id}-${seed}`}
    />
  );
};

/** a bicycle rider silhouette crossing far background */
export const Cyclist: React.FC<{ t: number; y?: number; period?: number; offset?: number; dir?: 1 | -1; s?: number }> = ({
  t,
  y = 700,
  period = 34,
  offset = 0,
  dir = 1,
  s = 0.5,
}) => {
  const tl = (((t + offset) % period) + period) % period;
  const dist = tl * 160;
  if (dist > 2400) return null;
  const x = dir === 1 ? -200 + dist : 2150 - dist;
  const rot = (dist / 38) * (180 / Math.PI);
  const pedal = (dist / 60) * 1.0;
  const wheel = (cx: number) => (
    <g transform={`translate(${cx} 0) rotate(${rot})`}>
      <circle r={34} fill="none" stroke="#24201c" strokeWidth={6} />
      <line x1={-30} y1={0} x2={30} y2={0} stroke="#8a9096" strokeWidth={2} />
      <line x1={0} y1={-30} x2={0} y2={30} stroke="#8a9096" strokeWidth={2} />
    </g>
  );
  const fx = Math.cos(pedal) * 14;
  const fy = Math.sin(pedal) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`} opacity={0.9}>
      <ellipse cx={0} cy={36} rx={80} ry={7} fill="#000" opacity={0.18} />
      {wheel(-48)}
      {wheel(48)}
      <path d="M -48 0 L -6 0 L 20 -48 L -20 -48 Z M 20 -48 L 48 0 M 24 -60 L 32 -66" stroke="#7a2f26" strokeWidth={6} fill="none" strokeLinejoin="round" />
      {/* rider */}
      <path d={`M -14 -60 L 4 -128 L 26 -66`} stroke="#5c6a5e" strokeWidth={22} strokeLinecap="round" fill="none" />
      <path d={`M -14 -60 L ${-6 + fx} ${-18 + fy}`} stroke="#3d3a36" strokeWidth={13} strokeLinecap="round" />
      <path d={`M -14 -60 L ${-6 - fx} ${-18 - fy}`} stroke="#2f2c29" strokeWidth={13} strokeLinecap="round" />
      <circle cx={8} cy={-150} r={17} fill="#a8704a" stroke={OUT} strokeWidth={3} />
      <path d="M -8 -156 Q 8 -176 24 -156" fill="#1f1a16" />
    </g>
  );
};

/** fluttering cloth / bunting strip (implied breeze) */
export const Bunting: React.FC<{ t: number; x0: number; x1: number; y: number; n?: number }> = ({ t, x0, x1, y, n = 9 }) => {
  const cols = ['#c94a38', '#e8b931', '#2e7045', '#4e7385'];
  const pts = Array.from({ length: n }).map((_, i) => x0 + ((x1 - x0) * (i + 0.5)) / n);
  const sag = (x: number) => y + Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 26;
  return (
    <g>
      <path d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + 52} ${x1} ${y}`} stroke="#3b2d20" strokeWidth={2} fill="none" />
      {pts.map((px, i) => {
        const sw = Math.sin(t * 2.2 + i * 0.8) * 7;
        const yy = sag(px);
        return (
          <path
            key={i}
            d={`M ${px - 13} ${yy} L ${px + 13} ${yy} L ${px + sw * 0.4} ${yy + 30} Z`}
            fill={cols[i % cols.length]}
            stroke={OUT}
            strokeWidth={1.5}
            opacity={0.9}
          />
        );
      })}
    </g>
  );
};

/** dust motes kicked up / soft smoke wisps rising from a point */
export const Steam: React.FC<{ t: number; x: number; y: number; s?: number; op?: number }> = ({ t, x, y, s = 1, op = 0.5 }) => (
  <g pointerEvents="none" opacity={op}>
    {[0, 1, 2].map((i) => {
      const ph = ((t * 0.45 + i / 3) % 1 + 1) % 1;
      const yy = y - ph * 70 * s;
      const xx = x + Math.sin(ph * 6 + i) * 8 * s;
      return <circle key={i} cx={xx} cy={yy} r={(6 + ph * 12) * s} fill="#fff" opacity={(1 - ph) * 0.35} />;
    })}
  </g>
);

/** night fireflies */
export const Fireflies: React.FC<{ t: number; n?: number }> = ({ t, n = 9 }) => (
  <g pointerEvents="none">
    {Array.from({ length: n }).map((_, i) => {
      const x = 200 + ((i * 397) % 1500) + Math.sin(t * 0.4 + i) * 40;
      const y = 520 + ((i * 211) % 300) + Math.cos(t * 0.33 + i * 2) * 30;
      const glow = clamp(0.5 + 0.5 * Math.sin(t * 1.7 + i * 1.3), 0, 1);
      return <circle key={i} cx={x} cy={y} r={3.2} fill="#f6f2a0" opacity={glow * 0.8} />;
    })}
  </g>
);
