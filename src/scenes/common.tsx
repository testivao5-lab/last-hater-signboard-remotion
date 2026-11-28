// Shared staging pieces for the shot files: ambient life layers and small hand props.
import React from "react";
import { Birds, Walker, Cyclist, Steam, Fireflies } from "../art/BgLife";
import { Person, ActorSpec } from "../art/Person";
import { walkKeys } from "../lib/act";
import { TeaGlass, BambooLadder } from "../art/Props";
import { LADDER, SHOP, FACADE_Y, SIGN_MOUNT_POS, pz } from "./kit";
import { V2, clamp } from "../lib/anim";
import { CharId } from "../art/Person";

const OUT = "#2b1d17";

/** Living bazaar background (Bible §11). Uses GLOBAL time so passers continue across cuts. */
export const BazaarLife: React.FC<{
  g: number;
  density?: 0 | 1 | 2;
  birds?: boolean;
  cyclist?: boolean;
  night?: boolean;
}> = ({ g, density = 1, birds = true, cyclist = true }) => {
  const walkers: {
    id: CharId;
    period: number;
    offset: number;
    dir: 1 | -1;
    y: number;
    s: number;
    speed: number;
    seed: number;
  }[] = [
    {
      id: "X1",
      period: 47,
      offset: 3,
      dir: 1,
      y: 702,
      s: pz(702),
      speed: 62,
      seed: 31,
    },
    {
      id: "X2",
      period: 59,
      offset: 21,
      dir: -1,
      y: 708,
      s: pz(708),
      speed: 52,
      seed: 32,
    },
    {
      id: "X3",
      period: 71,
      offset: 40,
      dir: 1,
      y: 696,
      s: pz(696),
      speed: 44,
      seed: 33,
    },
  ];
  const n = density === 0 ? 0 : density === 1 ? 2 : 3;
  return (
    <g pointerEvents="none">
      {birds && <Birds t={g} seed={2} y={120} count={3} period={31} op={0.6} />}
      {birds && (
        <Birds t={g + 13} seed={5} y={190} count={2} period={43} op={0.45} />
      )}
      {walkers.slice(0, n).map((w) => (
        <Walker
          key={w.id}
          t={g}
          id={w.id}
          y={w.y}
          scale={w.s}
          speed={w.speed}
          period={w.period}
          offset={w.offset}
          dir={w.dir}
          seed={w.seed}
          op={0.9}
        />
      ))}
      {cyclist && density > 0 && (
        <Cyclist
          t={g}
          y={688}
          period={53}
          offset={11}
          dir={-1}
          s={pz(688) * 0.9}
        />
      )}
    </g>
  );
};

/** ground lines of the lane seen through the workshop door (outdoor ground starts at y540; eye-level
 *  horizon of the room is 255, so a standing adult there is pz(y,'workshop') — heads line up with the horizon) */
export const DOOR_Y1 = 612;
export const DOOR_Y2 = 626;
/** passers seen only through the workshop doorway (x 95..455) */
export const DoorwayLife: React.FC<{
  g: number;
  sid: string;
  extra?: React.ReactNode;
  generic?: boolean;
}> = ({ g, sid, extra, generic = true }) => (
  <g pointerEvents="none">
    <defs>
      <clipPath id={`door-${sid}`}>
        <rect x={100} y={150} width={352} height={590} />
      </clipPath>
    </defs>
    <g clipPath={`url(#door-${sid})`}>
      {generic && (
        <Walker
          t={g}
          id="X1"
          y={DOOR_Y1}
          scale={pz(DOOR_Y1, "workshop")}
          speed={58}
          period={23}
          offset={4}
          dir={1}
          seed={41}
        />
      )}
      {generic && (
        <Walker
          t={g}
          id="X2"
          y={DOOR_Y2}
          scale={pz(DOOR_Y2, "workshop")}
          speed={50}
          period={29}
          offset={17}
          dir={-1}
          seed={42}
        />
      )}
      {extra}
    </g>
  </g>
);

export const NightLife: React.FC<{ g: number }> = ({ g }) => (
  <Fireflies t={g} n={11} />
);

/** small jute shopping bag (SH07 gift) */
export const JuteBag: React.FC<{ at: V2; s?: number }> = ({ at, s = 1 }) => (
  <g transform={`translate(${at[0]} ${at[1]}) scale(${s})`}>
    <path
      d="M -10 0 Q 0 -20 10 0"
      stroke="#6b4a2a"
      strokeWidth={3}
      fill="none"
    />
    <path
      d="M -22 0 L 22 0 L 18 40 L -18 40 Z"
      fill="#c2a06a"
      stroke={OUT}
      strokeWidth={2.4}
    />
    <path d="M -16 12 L 16 12" stroke="#8a6a3c" strokeWidth={2} />
    <circle
      cx={-6}
      cy={-2}
      r={6}
      fill="#d9472f"
      stroke={OUT}
      strokeWidth={1.6}
    />
    <path d="M 4 -6 l 8 -8" stroke="#3f7d3a" strokeWidth={3} />
  </g>
);

/** tea glass carried in a hand */
export const HeldTea: React.FC<{ at: V2; s?: number }> = ({ at, s = 1 }) => (
  <TeaGlass x={at[0]} y={at[1] + 14} s={s} steam={1} />
);

/** the old brush lying on the courtyard bench (SH23) */
export const LyingBrush: React.FC<{ x: number; y: number; rot?: number }> = ({
  x,
  y,
  rot = -8,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect
      x={-46}
      y={-4}
      width={64}
      height={8}
      rx={4}
      fill="#8a5a33"
      stroke={OUT}
      strokeWidth={2}
    />
    <rect
      x={18}
      y={-5}
      width={12}
      height={10}
      fill="#a9b1b8"
      stroke={OUT}
      strokeWidth={1.6}
    />
    <path
      d="M 30 -5 Q 48 0 30 5 Z"
      fill="#2b5c3a"
      stroke={OUT}
      strokeWidth={1.6}
    />
  </g>
);

/** neighbour's ducks asleep by the fence (SH22) */
export const SleepingDucks: React.FC<{
  x: number;
  y: number;
  t: number;
  s?: number;
}> = ({ x, y, t, s = 1 }) => (
  // Sleeping farmyard ducks (head turned back & tucked on the wing) — sized for their depth by the caller
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[
      [0, 0, 1, false],
      [92, 8, 0.94, true],
      [176, -4, 0.88, false],
    ].map(([dx, dy, k, fl], i) => {
      const br = 1 + Math.sin(t * 1.25 + i * 1.9) * 0.025; // slow breathing
      return (
        <g
          key={i}
          transform={`translate(${dx} ${dy}) scale(${(fl ? -1 : 1) * (k as number)} ${k as number})`}
        >
          <ellipse cx={4} cy={4} rx={46} ry={8} fill="#000" opacity={0.22} />
          <g
            transform={`scale(1 ${br})`}
            style={{ transformOrigin: "0px 0px" }}
          >
            {/* body: rounded front, pointed tail */}
            <path
              d="M -40 -12 Q -44 -34 -18 -38 Q 14 -42 34 -30 L 50 -38 Q 46 -18 38 -8 Q 20 2 -14 2 Q -38 2 -40 -12 Z"
              fill="#e9e4d6"
              stroke={OUT}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            {/* folded wing */}
            <path
              d="M -14 -24 Q 10 -34 34 -24 Q 18 -10 -6 -12 Z"
              fill="#d3ccba"
              stroke={OUT}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <path
              d="M 0 -20 Q 12 -24 24 -21"
              stroke="#a79f8c"
              strokeWidth={1.4}
              fill="none"
            />
            {/* head turned back and resting on the wing */}
            <ellipse
              cx={-8}
              cy={-40}
              rx={15}
              ry={12}
              fill="#efeadc"
              stroke={OUT}
              strokeWidth={2.2}
            />
            <path
              d="M 4 -44 Q 18 -46 22 -40 Q 16 -36 4 -37 Z"
              fill="#e0a13c"
              stroke={OUT}
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
            {/* closed eye */}
            <path
              d="M -14 -42 Q -10 -39 -6 -42"
              stroke={OUT}
              strokeWidth={1.6}
              fill="none"
              strokeLinecap="round"
            />
          </g>
        </g>
      );
    })}
  </g>
);

/** flickering TV glow on a distant window (SH22) */
export const TvGlow: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  t: number;
  on: number;
}> = ({ x, y, w, h, t, on }) => {
  const f =
    0.5 +
    0.25 * Math.sin(t * 9.1) +
    0.2 * Math.sin(t * 23.7 + 1) +
    0.15 * Math.sin(t * 3.3);
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill="#8fb4ff"
      opacity={clamp(f, 0, 1) * 0.35 * on}
      style={{ mixBlendMode: "screen" }}
    />
  );
};

/** steam from a kettle / chulha */
export const KettleSteam: React.FC<{
  t: number;
  x: number;
  y: number;
  on?: number;
}> = ({ t, x, y, on = 1 }) => <Steam t={t} x={x} y={y} s={0.9} op={0.6 * on} />;

/** camera flash pop (SH35 photos) */
export const Flash: React.FC<{ t: number; at: number[] }> = ({ t, at }) => {
  let o = 0;
  for (const a of at)
    if (t >= a && t < a + 0.25) o = Math.max(o, 1 - (t - a) / 0.25);
  return o > 0 ? (
    <rect
      x={-2000}
      y={-2000}
      width={6000}
      height={6000}
      fill="#fffaf0"
      opacity={o * 0.28}
    />
  ) : null;
};

/** a scripted background passer (rendered in the bgFront layer, optionally clipped e.g. to a doorway) */
export const Passer: React.FC<{
  t: number;
  g: number;
  id: CharId;
  keys: [number, number][];
  y: number;
  scale: number;
  seed?: number;
  extra?: Partial<ActorSpec>;
  look?: number;
  carry?: (x: number, flip: boolean) => React.ReactNode;
}> = ({ t, g, id, keys, y, scale, seed = 7, extra, look, carry }) => {
  const w = walkKeys(t, keys, 46, scale);
  if (w.x < -260 || w.x > 2180) return null;
  const flip = w.flip ?? false;
  return (
    <g>
      <Person
        a={{
          id,
          x: w.x,
          y,
          scale,
          flip,
          walk: w.walk,
          walkBlend: w.walkBlend,
          expr: "neutral",
          look: look ?? (flip ? -0.5 : 0.5),
          seed,
          ...extra,
        }}
        t={g}
        instanceId={`passer-${id}-${seed}`}
      />
      {carry && carry(w.x, flip)}
    </g>
  );
};

/** a small finished shop signboard (memory montage) */
export const MiniBoard: React.FC<{
  x: number;
  y: number;
  text: string;
  bg: string;
  fg: string;
  s?: number;
  rot?: number;
  op?: number;
}> = ({ x, y, text, bg, fg, s = 1, rot = 0, op = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
    <rect
      x={-92}
      y={-34}
      width={184}
      height={68}
      rx={6}
      fill={bg}
      stroke={OUT}
      strokeWidth={3.5}
    />
    <rect
      x={-84}
      y={-26}
      width={168}
      height={52}
      rx={4}
      fill="none"
      stroke={fg}
      strokeWidth={1.6}
      opacity={0.6}
    />
    <text
      x={0}
      y={9}
      textAnchor="middle"
      fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
      fontSize={25}
      fontWeight={700}
      fill={fg}
    >
      {text}
    </text>
  </g>
);

/** pop-in scale for montage items */
export const popIn = (t: number, at: number) => {
  const x = clamp((t - at) / 0.35);
  if (x <= 0) return 0;
  return x >= 1
    ? 1
    : 1 + Math.sin(x * Math.PI) * 0.12 - (1 - x) * (1 - x) * 0.9;
};

/** the bamboo ladder against the bookshop facade (left or right of the board); props are resolved now */
export const shopLadder = (side: "L" | "R" = "L") => {
  const m = SIGN_MOUNT_POS[0];
  const fx = (side === "L" ? LADDER.footX : 2 * m - LADDER.footX) + SHOP.dx;
  const tx = (side === "L" ? LADDER.topX : 2 * m - LADDER.topX) + SHOP.dx;
  return (
    <BambooLadder
      key={`ladder${side}`}
      footX={fx}
      footY={FACADE_Y}
      topX={tx}
      topY={LADDER.topY}
      rung={LADDER.rung}
    />
  );
};
