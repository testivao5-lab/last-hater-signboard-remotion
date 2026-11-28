import React from "react";
import { HEIGHT, WIDTH } from "../lib/story";
import { mixHex, sway } from "../lib/anim";
import type { Pal } from "./palette";

const OUT = "#2b1d17";
const shade = (c: string, k: number) => mixHex(c, "#000000", k);
const lite = (c: string, k: number) => mixHex(c, "#ffffff", k);

/** 1. Jalal's Sign-Painting Workshop (Interior/Exterior Hybrid) */
export const WorkshopEnv: React.FC<{
  pal: Pal;
  t: number;
  sid: string;
  memoryGrade?: boolean;
}> = ({ pal, t, sid }) => {
  const leafSway = sway(t, 4, 3.8, 1);

  return (
    <g>
      <defs>
        <linearGradient id={`wsky-${sid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={pal.sky} />
          <stop offset="1" stopColor={pal.sky2} />
        </linearGradient>
        <linearGradient id={`wwall-${sid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={pal.wall} />
          <stop offset="1" stopColor={pal.wall2} />
        </linearGradient>
        <linearGradient id={`wfloor-${sid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={pal.floor} />
          <stop offset="1" stopColor={shade(pal.floor, 0.32)} />
        </linearGradient>
      </defs>

      {/* Main workshop back wall (weathered plaster & timber) */}
      <rect
        x={0}
        y={0}
        width={WIDTH}
        height={745}
        fill={`url(#wwall-${sid})`}
      />

      {/* Subtle plaster texture & brick patches on workshop wall */}
      <g
        opacity={0.22}
        stroke={shade(pal.wall2, 0.35)}
        strokeWidth={2}
        fill="none"
      >
        <path d="M 560 220 L 680 220 L 680 295 L 560 295 Z M 560 257 L 680 257 M 620 220 L 620 257" />
        <path d="M 1560 410 L 1690 410 L 1690 480 L 1560 480 Z M 1560 445 L 1690 445" />
        <path d="M 880 180 q 45 18 90 -4 M 1120 510 q 60 -12 110 8" />
      </g>

      {/* Corrugated Tin Roof (টিনের চাল) & Timber Rafters at top */}
      <g>
        <rect
          x={0}
          y={0}
          width={WIDTH}
          height={108}
          fill="#5c4d42"
          stroke={OUT}
          strokeWidth={3.5}
        />
        {/* Repeating corrugated tin ribs + rust streaks */}
        {Array.from({ length: 32 }).map((_, i) => {
          const rx = i * 62;
          return (
            <g key={i}>
              <rect
                x={rx}
                y={0}
                width={30}
                height={96}
                fill="#75685c"
                opacity={0.45}
              />
              <line
                x1={rx}
                y1={0}
                x2={rx}
                y2={98}
                stroke="#3d322a"
                strokeWidth={2}
                opacity={0.6}
              />
              {i % 5 === 0 && (
                <path
                  d={`M ${rx + 12} 45 L ${rx + 16} 96`}
                  stroke="#8c462b"
                  strokeWidth={4}
                  opacity={0.5}
                />
              )}
            </g>
          );
        })}
        {/* Horizontal timber beam */}
        <rect
          x={0}
          y={94}
          width={WIDTH}
          height={24}
          fill={pal.woodDark}
          stroke={OUT}
          strokeWidth={3.5}
        />
      </g>

      {/* Open Workshop Doorway on Left (x: 95..455) looking out to Bazaar Lane */}
      <g>
        <rect
          x={95}
          y={135}
          width={360}
          height={610}
          fill={`url(#wsky-${sid})`}
          stroke={OUT}
          strokeWidth={4}
        />
        {/* Distant bazaar roof & mango foliage outside doorway */}
        <g transform={`translate(280 260) rotate(${leafSway * 0.4})`}>
          <circle cx={-40} cy={10} r={75} fill="#4d7a4e" opacity={0.75} />
          <circle cx={35} cy={-10} r={85} fill="#3d6640" opacity={0.8} />
          <circle cx={10} cy={35} r={65} fill="#628f58" opacity={0.7} />
        </g>
        {/* Distant bazaar lane ground outside doorway */}
        <rect
          x={97}
          y={540}
          width={356}
          height={203}
          fill="#b89f7d"
          opacity={0.75}
        />
        {/* Corrugated tin awning overhang visible at top of doorway */}
        <path
          d="M 95 135 L 455 135 L 440 190 L 110 190 Z"
          fill="#6e5a49"
          stroke={OUT}
          strokeWidth={3}
        />
        {/* Doorway wooden frame */}
        <rect
          x={85}
          y={125}
          width={16}
          height={620}
          fill={pal.woodDark}
          stroke={OUT}
          strokeWidth={3}
        />
        <rect
          x={450}
          y={125}
          width={16}
          height={620}
          fill={pal.woodDark}
          stroke={OUT}
          strokeWidth={3}
        />
        <rect
          x={80}
          y={120}
          width={392}
          height={18}
          fill={pal.woodDark}
          stroke={OUT}
          strokeWidth={3}
        />
      </g>

      {/* Wooden Bench in front/side of doorway (সামনে কাঠের বেঞ্চি) */}
      <g transform="translate(520 675)">
        <rect
          x={-120}
          y={0}
          width={240}
          height={18}
          rx={3}
          fill={pal.wood}
          stroke={OUT}
          strokeWidth={3.2}
        />
        <rect
          x={-100}
          y={18}
          width={18}
          height={72}
          fill={pal.woodDark}
          stroke={OUT}
          strokeWidth={3}
        />
        <rect
          x={82}
          y={18}
          width={18}
          height={72}
          fill={pal.woodDark}
          stroke={OUT}
          strokeWidth={3}
        />
        <rect
          x={-90}
          y={44}
          width={180}
          height={10}
          fill={pal.woodDark}
          stroke={OUT}
          strokeWidth={2.5}
        />
      </g>

      {/* Wall Rack of Hanging Old Paint Brushes (দেয়ালে ঝুলাইয়া রাখা পুরোনো তুলি) */}
      <g transform="translate(830 215)">
        <rect
          x={-130}
          y={-8}
          width={260}
          height={16}
          rx={3}
          fill={pal.woodDark}
          stroke={OUT}
          strokeWidth={3}
        />
        {[-95, -50, -5, 40, 85].map((bx, i) => (
          <g
            key={i}
            transform={`translate(${bx} 4) rotate(${Math.sin(t * 0.8 + i) * 0.8})`}
          >
            <circle cx={0} cy={-4} r={3.5} fill="#2b1d17" />
            <path
              d="M -4 0 L 4 0 L 6 52 L -6 52 Z"
              fill="#7d5230"
              stroke={OUT}
              strokeWidth={2.4}
            />
            <rect
              x={-6.5}
              y={50}
              width={13}
              height={11}
              fill="#9aa4ad"
              stroke={OUT}
              strokeWidth={2}
            />
            <path
              d="M -6.5 61 L 6.5 61 L 8 84 L -8 84 Z"
              fill={i % 2 === 0 ? "#2b231d" : "#3b3026"}
              stroke={OUT}
              strokeWidth={2.2}
            />
            <rect
              x={-7.5}
              y={75}
              width={15}
              height={9}
              fill={["#e8b931", "#265c3a", "#b84237", "#d9d2c5", "#3d6d78"][i]}
              opacity={0.85}
            />
          </g>
        ))}
      </g>

      {/* Workshop Wall Shelf with Paint Tins & Past Sample Signboards */}
      <g transform="translate(1420 168)">
        <rect
          x={-240}
          y={0}
          width={480}
          height={18}
          rx={3}
          fill={pal.wood}
          stroke={OUT}
          strokeWidth={3.2}
        />
        <path
          d="M -200 18 L -180 54 L -180 18 Z M 200 18 L 180 54 L 180 18 Z"
          fill={pal.woodDark}
          stroke={OUT}
          strokeWidth={2.5}
        />
        {/* Enamel paint cans on shelf */}
        {[-190, -135, -80, 110, 160].map((px, i) => (
          <g key={i} transform={`translate(${px} -46)`}>
            <rect
              x={0}
              y={0}
              width={38}
              height={46}
              rx={3}
              fill="#7e8891"
              stroke={OUT}
              strokeWidth={2.6}
            />
            <rect
              x={2}
              y={12}
              width={34}
              height={20}
              fill={["#1b4d32", "#e8b931", "#a83c32", "#2c5878", "#d9d0c1"][i]}
            />
          </g>
        ))}
      </g>
      {/* Small sample board ‘জলাল আর্ট’ hung on its own nail, clear of the working spot */}
      <g transform="translate(1790 318)">
        <path
          d="M -40 0 L 0 -26 L 40 0"
          stroke="#5c4631"
          strokeWidth={2.5}
          fill="none"
        />
        <circle
          cx={0}
          cy={-26}
          r={4}
          fill="#3d2e20"
          stroke={OUT}
          strokeWidth={1.5}
        />
        <g transform="rotate(-1.5)">
          <rect
            x={-68}
            y={0}
            width={136}
            height={56}
            rx={4}
            fill="#3b2b1e"
            stroke={OUT}
            strokeWidth={2.8}
          />
          <text
            x={0}
            y={35}
            textAnchor="middle"
            fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
            fontSize={22}
            fontWeight={700}
            fill="#e6c875"
          >
            জলাল আর্ট
          </text>
        </g>
      </g>

      {/* Workshop Floor (compacted earth + wooden planks / cement base) */}
      <rect
        x={0}
        y={745}
        width={WIDTH}
        height={HEIGHT - 745}
        fill={`url(#wfloor-${sid})`}
        stroke={OUT}
        strokeWidth={3.5}
      />
      <g stroke={shade(pal.floor, 0.35)} strokeWidth={2} opacity={0.45}>
        <line x1={0} y1={815} x2={WIDTH} y2={815} />
        <line x1={0} y1={895} x2={WIDTH} y2={895} />
        <line x1={0} y1={985} x2={WIDTH} y2={985} />
      </g>
    </g>
  );
};

/** Workshop Foreground Worktable (drawn after character bodies so hands rest ON the worktable) */
export const WorkshopWorktable: React.FC<{ pal: Pal; sid: string }> = ({
  pal,
}) => (
  <g>
    {/* Table shadow on floor */}
    <ellipse cx={1360} cy={945} rx={390} ry={28} fill="#000" opacity={0.32} />
    {/* Table legs & front apron */}
    <rect
      x={1010}
      y={656}
      width={28}
      height={284}
      fill={pal.woodDark}
      stroke={OUT}
      strokeWidth={3.5}
    />
    <rect
      x={1680}
      y={656}
      width={28}
      height={284}
      fill={pal.woodDark}
      stroke={OUT}
      strokeWidth={3.5}
    />
    <rect
      x={1000}
      y={654}
      width={720}
      height={46}
      fill={shade(pal.wood, 0.18)}
      stroke={OUT}
      strokeWidth={3.5}
    />
    {/* Table top surface at y = 628..654 */}
    <path
      d="M 975 654 L 1015 624 L 1715 624 L 1745 654 Z"
      fill={pal.wood}
      stroke={OUT}
      strokeWidth={3.8}
      strokeLinejoin="round"
    />
    {/* Wood plank lines & paint stains on worktable */}
    <line
      x1={995}
      y1={639}
      x2={1730}
      y2={639}
      stroke={pal.woodDark}
      strokeWidth={2}
      opacity={0.55}
    />
    <ellipse cx={1140} cy={638} rx={24} ry={5} fill="#265c3a" opacity={0.45} />
    <ellipse cx={1540} cy={642} rx={18} ry={4} fill="#e8b931" opacity={0.5} />
  </g>
);

/** 2. Village Bazaar Lane & Tania's ‘পাতাঘর’ Bookshop Exterior */
export const BazaarLaneEnv: React.FC<{
  pal: Pal;
  t: number;
  sid: string;
  boardVersion?: "v1" | "v2" | "v2.1" | "v2.signed" | "jalal_new" | "none";
  openShutter?: boolean;
  shopDX?: number;
}> = ({ pal, t, sid, boardVersion = "v1", openShutter = true, shopDX = 0 }) => {
  const leafSway = sway(t, 3.2, 4.2, 2);
  const kettleSteam = 0.5 + 0.5 * Math.sin(t * 2.4);

  return (
    <g>
      <defs>
        <linearGradient id={`bsky-${sid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={pal.sky} />
          <stop offset="1" stopColor={pal.sky2} />
        </linearGradient>
        <linearGradient id={`broad-${sid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lite(pal.floor, 0.14)} />
          <stop offset="0.35" stopColor={pal.floor} />
          <stop offset="1" stopColor={shade(pal.floor, 0.28)} />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect x={0} y={0} width={WIDTH} height={640} fill={`url(#bsky-${sid})`} />

      {/* Distant tree line & village roof silhouettes across the market */}
      <g opacity={0.55}>
        <path
          d="M 0 520 Q 140 430 290 500 Q 450 420 620 510 L 620 620 L 0 620 Z"
          fill={mixHex(pal.sky2, "#4a6b53", 0.5)}
        />
        <path
          d="M 1520 510 Q 1680 420 1840 490 Q 1900 460 1920 500 L 1920 620 L 1520 620 Z"
          fill={mixHex(pal.sky2, "#4a6b53", 0.5)}
        />
      </g>

      {/* Large Mango Tree Canopy on Left shading the bazaar lane */}
      <g transform={`translate(240 120) rotate(${leafSway * 0.25})`}>
        <path
          d="M -30 490 L -18 140 L 22 140 L 34 490 Z"
          fill="#4f3928"
          stroke={OUT}
          strokeWidth={3.5}
        />
        <ellipse
          cx={-90}
          cy={80}
          rx={170}
          ry={110}
          fill="#2e5436"
          stroke={OUT}
          strokeWidth={3}
        />
        <ellipse
          cx={80}
          cy={60}
          rx={190}
          ry={120}
          fill="#3a6642"
          stroke={OUT}
          strokeWidth={3}
        />
        <ellipse cx={0} cy={20} rx={160} ry={100} fill="#4c7a50" />
      </g>

      {shopDX > -250 && (
        <>
          {/* Left Midground: Modest Rural Tea Stall (চায়ের দোকান) */}
          <g transform="translate(80 340)">
            {/* Bamboo & timber posts */}
            <rect
              x={20}
              y={60}
              width={16}
              height={240}
              fill="#6e5236"
              stroke={OUT}
              strokeWidth={3}
            />
            <rect
              x={340}
              y={60}
              width={16}
              height={240}
              fill="#6e5236"
              stroke={OUT}
              strokeWidth={3}
            />
            {/* Back wall & counter */}
            <rect
              x={28}
              y={110}
              width={316}
              height={185}
              fill="#7d6b58"
              stroke={OUT}
              strokeWidth={3}
            />
            <rect
              x={15}
              y={205}
              width={345}
              height={92}
              fill="#634832"
              stroke={OUT}
              strokeWidth={3.2}
            />
            {/* Corrugated tin awning */}
            <path
              d="M 0 65 L 375 65 L 395 112 L -15 112 Z"
              fill="#6b5647"
              stroke={OUT}
              strokeWidth={3.2}
            />
            {/* Hanging snack packets */}
            {[65, 105, 145].map((hx, i) => (
              <g key={i} transform={`translate(${hx} 112)`}>
                <rect
                  x={-10}
                  y={0}
                  width={20}
                  height={48}
                  rx={2}
                  fill={i % 2 === 0 ? "#d98a3c" : "#c94a38"}
                  stroke={OUT}
                  strokeWidth={2}
                />
                <rect
                  x={-10}
                  y={24}
                  width={20}
                  height={24}
                  rx={2}
                  fill="#e8c547"
                  stroke={OUT}
                  strokeWidth={2}
                />
              </g>
            ))}
            {/* Kettle with gentle steam */}
            <ellipse
              cx={270}
              cy={192}
              rx={22}
              ry={16}
              fill="#8d99a3"
              stroke={OUT}
              strokeWidth={2.6}
            />
            <path
              d="M 268 170 Q 260 150 272 132 M 278 172 Q 286 154 276 138"
              stroke="#fff"
              strokeWidth={2.2}
              fill="none"
              opacity={0.4 * kettleSteam}
              strokeLinecap="round"
            />
            {/* Wooden bench in front of tea stall */}
            <rect
              x={40}
              y={258}
              width={220}
              height={12}
              fill="#8a6240"
              stroke={OUT}
              strokeWidth={2.8}
            />
            <rect
              x={60}
              y={270}
              width={12}
              height={34}
              fill="#5c4028"
              stroke={OUT}
              strokeWidth={2.5}
            />
            <rect
              x={230}
              y={270}
              width={12}
              height={34}
              fill="#5c4028"
              stroke={OUT}
              strokeWidth={2.5}
            />
          </g>
        </>
      )}
      {/* Main Hero Building (Center-Right x: 620..1580): Tania's ‘পাতাঘর’ Bookshop / Jalal's Exterior Frontage */}
      <g transform={`translate(${620 + shopDX} 140)`}>
        {/* Plinth / foundation */}
        <rect
          x={-15}
          y={485}
          width={990}
          height={38}
          fill="#5e5246"
          stroke={OUT}
          strokeWidth={3.5}
        />
        {/* Main brick & lime-washed plaster shop wall */}
        <rect
          x={0}
          y={110}
          width={960}
          height={378}
          fill={pal.wall}
          stroke={OUT}
          strokeWidth={3.8}
        />
        {/* Brick texture patches */}
        <g
          stroke={shade(pal.wall2, 0.32)}
          strokeWidth={2}
          fill="none"
          opacity={0.3}
        >
          <rect x={45} y={240} width={110} height={54} />
          <line x1={45} y1={267} x2={155} y2={267} />
          <rect x={810} y={280} width={105} height={54} />
          <line x1={810} y1={307} x2={915} y2={307} />
        </g>

        {/* Corrugated Tin Sloped Roof with Overlapping Sheets & Ribs */}
        <path
          d="M -35 115 L 30 35 L 930 35 L 995 115 Z"
          fill="#635346"
          stroke={OUT}
          strokeWidth={3.8}
        />
        {Array.from({ length: 20 }).map((_, i) => (
          <line
            key={i}
            x1={30 + i * 47}
            y1={36}
            x2={-25 + i * 51}
            y2={114}
            stroke="#3d3128"
            strokeWidth={2.2}
            opacity={0.55}
          />
        ))}
        {/* Roof fascia beam (Signboard mounting beam) */}
        <rect
          x={-20}
          y={110}
          width={1000}
          height={22}
          fill={pal.woodDark}
          stroke={OUT}
          strokeWidth={3.5}
        />

        {/* Shop Doorway & Window */}
        {openShutter ? (
          <g>
            {/* Open Bookshop Interior visible through doorway */}
            <rect
              x={310}
              y={185}
              width={340}
              height={302}
              fill="#2e241c"
              stroke={OUT}
              strokeWidth={4}
            />
            {/* Bookshelves inside */}
            {[225, 275, 325, 375].map((sy, r) => (
              <g key={r}>
                <rect x={330} y={sy} width={300} height={8} fill="#6e4b2e" />
                {Array.from({ length: 12 }).map((_, b) => (
                  <rect
                    key={b}
                    x={340 + b * 23}
                    y={sy - 32}
                    width={18}
                    height={32}
                    rx={1.5}
                    fill={
                      ["#b84237", "#2e6b47", "#d9a13b", "#3b688c", "#c97238"][
                        (r + b) % 5
                      ]
                    }
                    stroke={OUT}
                    strokeWidth={1.5}
                  />
                ))}
              </g>
            ))}
            {/* Open wooden door panels folded back */}
            <rect
              x={245}
              y={185}
              width={65}
              height={302}
              fill={pal.wood}
              stroke={OUT}
              strokeWidth={3.5}
            />
            <rect
              x={650}
              y={185}
              width={65}
              height={302}
              fill={pal.wood}
              stroke={OUT}
              strokeWidth={3.5}
            />
          </g>
        ) : (
          /* Closed wooden shutters */
          <g>
            <rect
              x={310}
              y={185}
              width={340}
              height={302}
              fill={pal.woodDark}
              stroke={OUT}
              strokeWidth={4}
            />
            <line
              x1={480}
              y1={185}
              x2={480}
              y2={487}
              stroke={OUT}
              strokeWidth={3.5}
            />
          </g>
        )}

        {/* Side window with wooden bars */}
        <rect
          x={85}
          y={220}
          width={120}
          height={135}
          fill="#362c24"
          stroke={OUT}
          strokeWidth={3.5}
        />
        <rect
          x={755}
          y={220}
          width={120}
          height={135}
          fill="#362c24"
          stroke={OUT}
          strokeWidth={3.5}
        />
        {[115, 145, 175].map((wx) => (
          <line
            key={wx}
            x1={wx}
            y1={220}
            x2={wx}
            y2={355}
            stroke={pal.wood}
            strokeWidth={3}
          />
        ))}
        {[785, 815, 845].map((wx) => (
          <line
            key={wx}
            x1={wx}
            y1={220}
            x2={wx}
            y2={355}
            stroke={pal.wood}
            strokeWidth={3}
          />
        ))}
      </g>

      {/* Bazaar Road Ground (Compacted earth with brick patches & wheel ruts) */}
      <rect
        x={0}
        y={640}
        width={WIDTH}
        height={HEIGHT - 640}
        fill={`url(#broad-${sid})`}
        stroke={OUT}
        strokeWidth={3.5}
      />
      {/* Road wheel ruts, brick patches & grass tufts */}
      <g opacity={0.38}>
        <path
          d="M 0 765 Q 520 750 1120 772 T 1920 760"
          stroke={shade(pal.floor, 0.45)}
          strokeWidth={8}
          fill="none"
        />
        <path
          d="M 0 845 Q 620 860 1240 838 T 1920 852"
          stroke={shade(pal.floor, 0.45)}
          strokeWidth={6}
          fill="none"
        />
        {/* Brick patches embedded in earthen road */}
        {[280, 740, 1340, 1680].map((bx, i) => (
          <g key={i} transform={`translate(${bx} ${710 + (i % 2) * 165})`}>
            <rect
              x={0}
              y={0}
              width={44}
              height={20}
              rx={2}
              fill="#9c523b"
              stroke={OUT}
              strokeWidth={1.8}
            />
            <rect
              x={48}
              y={3}
              width={42}
              height={19}
              rx={2}
              fill="#8c4732"
              stroke={OUT}
              strokeWidth={1.8}
            />
          </g>
        ))}
      </g>

      {/* Signboard mounted above bookshop doorway (x=1100, y=248) */}
      {boardVersion !== "none" && (
        <g id="mounted-signboard-slot">
          {/* Rendered by scene props or default slot */}
        </g>
      )}
    </g>
  );
};

/** 3. Tania's ‘পাতাঘর’ Bookshop Interior (Opening Day SH35–SH38) */
export const BookshopInteriorEnv: React.FC<{
  pal: Pal;
  t: number;
  sid: string;
}> = ({ pal, sid }) => (
  <g>
    <defs>
      <linearGradient id={`ibwall-${sid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={lite(pal.wall, 0.08)} />
        <stop offset="1" stopColor={pal.wall2} />
      </linearGradient>
    </defs>

    {/* Warm plaster walls */}
    <rect x={0} y={0} width={WIDTH} height={735} fill={`url(#ibwall-${sid})`} />
    <rect
      x={0}
      y={0}
      width={WIDTH}
      height={85}
      fill={pal.woodDark}
      stroke={OUT}
      strokeWidth={3.5}
    />

    {/* Open entrance doorway on Left looking out to the sunny bazaar */}
    <rect
      x={110}
      y={135}
      width={340}
      height={600}
      fill={pal.sky}
      stroke={OUT}
      strokeWidth={4}
    />
    <rect
      x={112}
      y={510}
      width={336}
      height={223}
      fill="#c4ab89"
      opacity={0.8}
    />

    {/* Large Wooden Bookshelves filled with Bengali books (Center-Back x: 540..1360) */}
    <g transform="translate(540 140)">
      <rect
        x={0}
        y={0}
        width={820}
        height={540}
        rx={4}
        fill={pal.woodDark}
        stroke={OUT}
        strokeWidth={4}
      />
      <rect x={18} y={18} width={784} height={504} fill="#3b291b" />
      {[120, 235, 350, 465].map((sy, row) => (
        <g key={row}>
          <rect
            x={14}
            y={sy}
            width={792}
            height={14}
            fill={pal.wood}
            stroke={OUT}
            strokeWidth={2.8}
          />
          {Array.from({ length: 24 }).map((_, col) => {
            const bh = 68 + ((row * 7 + col * 5) % 24);
            const bw = 24 + ((col * 3) % 8);
            const bx = 32 + col * 31;
            const colors = [
              "#c4493a",
              "#2e6b48",
              "#e0a938",
              "#39688a",
              "#8c527a",
              "#d47438",
            ];
            return (
              <rect
                key={col}
                x={bx}
                y={sy - bh}
                width={bw}
                height={bh}
                rx={2}
                fill={colors[(row + col) % colors.length]}
                stroke={OUT}
                strokeWidth={2}
              />
            );
          })}
        </g>
      ))}
    </g>

    {/* Decorative Bengali Reading Corner Banner on Right Wall */}
    <g transform="translate(1620 230)">
      <rect
        x={-160}
        y={-55}
        width={320}
        height={110}
        rx={6}
        fill="#1b4d32"
        stroke={OUT}
        strokeWidth={3.5}
      />
      <text
        x={0}
        y={-4}
        textAnchor="middle"
        fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
        fontSize={34}
        fontWeight={800}
        fill="#ffe054"
      >
        পাতাঘর পাঠচক্র
      </text>
      <text
        x={0}
        y={32}
        textAnchor="middle"
        fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
        fontSize={18}
        fontWeight={600}
        fill="#e6f2d8"
      >
        এসো বই পড়ি, নতুন জগৎ গড়ি
      </text>
    </g>

    {/* Floor & Woven Reading Mat (শীতলপাটি) on Right for Children */}
    <rect
      x={0}
      y={735}
      width={WIDTH}
      height={HEIGHT - 735}
      fill={pal.floor}
      stroke={OUT}
      strokeWidth={3.5}
    />
    <g transform="translate(1380 865)">
      <polygon
        points="-360,-55 380,-55 440,85 -420,85"
        fill="#c9ab74"
        stroke="#7a422e"
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <line
        x1={-375}
        y1={-15}
        x2={395}
        y2={-15}
        stroke="#8c4a32"
        strokeWidth={3}
        opacity={0.55}
      />
      <line
        x1={-395}
        y1={35}
        x2={415}
        y2={35}
        stroke="#8c4a32"
        strokeWidth={3}
        opacity={0.55}
      />
    </g>
  </g>
);

/** 4. Jalal's Homestead Courtyard at Night (SH22–SH23) */
export const NightCourtyardEnv: React.FC<{
  pal: Pal;
  t: number;
  sid: string;
}> = ({ pal, t, sid }) => {
  const leafSway = sway(t, 2.2, 5.2, 3);

  return (
    <g>
      <defs>
        <linearGradient id={`nsky-${sid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={pal.sky2} />
          <stop offset="1" stopColor={pal.sky} />
        </linearGradient>
        <radialGradient id={`win-${sid}`} cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="#ffdfa0" stopOpacity={0.95} />
          <stop offset="0.4" stopColor="#ffb85c" stopOpacity={0.45} />
          <stop offset="1" stopColor="#ffb85c" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Deep night sky + stars */}
      <rect x={0} y={0} width={WIDTH} height={680} fill={`url(#nsky-${sid})`} />
      {[
        [180, 95],
        [420, 140],
        [680, 75],
        [940, 120],
        [1180, 85],
        [310, 220],
        [790, 195],
      ].map(([sx, sy], i) => (
        <circle
          key={i}
          cx={sx}
          cy={sy}
          r={1.6 + (i % 2) * 0.6}
          fill="#e8f0ff"
          opacity={0.35 + 0.25 * Math.sin(t * 1.4 + i)}
        />
      ))}

      {/* Dark silhouetted rural foliage in background */}
      <g
        transform={`translate(220 420) rotate(${leafSway * 0.3})`}
        opacity={0.85}
      >
        <ellipse cx={0} cy={0} rx={210} ry={130} fill="#0e1526" />
        <ellipse cx={160} cy={30} rx={180} ry={110} fill="#121b30" />
      </g>

      {/* Rural Homestead House Wall & One Distant Warm Window Light (on Right x: 1180..1860) */}
      <g transform="translate(1180 180)">
        <path
          d="M -40 110 L 30 20 L 650 20 L 710 110 Z"
          fill="#1e2536"
          stroke="#0b0e17"
          strokeWidth={3.5}
        />
        <rect
          x={0}
          y={110}
          width={680}
          height={390}
          fill={pal.wall}
          stroke="#0b0e17"
          strokeWidth={3.5}
        />
        {/* Warm glowing window */}
        <circle cx={340} cy={245} r={210} fill={`url(#win-${sid})`} />
        <rect
          x={285}
          y={185}
          width={110}
          height={125}
          rx={3}
          fill="#ffd484"
          stroke={OUT}
          strokeWidth={3.5}
        />
        <line
          x1={340}
          y1={185}
          x2={340}
          y2={310}
          stroke={OUT}
          strokeWidth={3}
        />
        <line
          x1={285}
          y1={247}
          x2={395}
          y2={247}
          stroke={OUT}
          strokeWidth={3}
        />
      </g>

      {/* Swept Compacted Earth Courtyard Ground (উঠান) */}
      <rect
        x={0}
        y={680}
        width={WIDTH}
        height={HEIGHT - 680}
        fill={pal.floor}
        stroke="#0b0e17"
        strokeWidth={3.5}
      />
      {/* Warm window light pool on courtyard earth */}
      <ellipse
        cx={1520}
        cy={700}
        rx={200}
        ry={24}
        fill="#ffc875"
        opacity={0.16}
      />

      {/* Low Wooden Sitting Bench in Courtyard (x: 780, y: 785) */}
      <g transform="translate(780 785)">
        <ellipse cx={0} cy={76} rx={185} ry={16} fill="#000" opacity={0.45} />
        <rect
          x={-160}
          y={0}
          width={320}
          height={20}
          rx={4}
          fill={pal.wood}
          stroke={OUT}
          strokeWidth={3.5}
        />
        <rect
          x={-130}
          y={20}
          width={22}
          height={54}
          fill={pal.woodDark}
          stroke={OUT}
          strokeWidth={3}
        />
        <rect
          x={108}
          y={20}
          width={22}
          height={54}
          fill={pal.woodDark}
          stroke={OUT}
          strokeWidth={3}
        />
      </g>
    </g>
  );
};
