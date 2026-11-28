// SH15–SH27 — every beat anchored to narration cues via c.T(line,k) / c.E(line,k)
import { PAL } from "../art/palette";
import type { Expr } from "../art/Person";
import {
  SignboardV1,
  SignboardV2,
  LayoutPaperSheet,
  PaintPotsAndTools,
  BookStack,
  TeaGlass,
} from "../art/Props";
import { clamp, lerp, sway, V2, bounceOut } from "../lib/anim";
import {
  arm,
  restHand,
  ex,
  lookAt,
  lookSwitch,
  live,
  nod,
  nods,
  pointTo,
  ramp,
  shake,
  sigh,
  strokeHand,
  take,
  walkKeys,
  wipeHand,
  laugh,
  murmur,
  win,
} from "../lib/act";
import {
  Ctx,
  SceneOut,
  SIGN_MOUNT_POS,
  WORKTABLE_Y,
  jalalPaint,
  cutCam,
  sg,
  mountX,
  pz,
} from "./kit";
import {
  BazaarLife,
  DoorwayLife,
  NightLife,
  LyingBrush,
  SleepingDucks,
  TvGlow,
  Passer,
} from "./common";

const L = lookAt;
const WT = WORKTABLE_Y;
const BOARD_T: V2 = [1355, WT - 22]; // Board V1 lying on the worktable

/* SH15 — Nabil: “সৌন্দর্য থাকুক চাচা…” → Jalal stung, snaps back → Nabil folds the paper, looks at the board, leaves */
export const sh15 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tN = c.T(93, 0);
  const tHurt = c.T(95, 0);
  const tAnnoy = c.T(97, 0);
  const tJ1 = c.T(97, 1);
  const tJ2 = c.T(97, 2);
  const tQuiet = c.T(99, 0);
  const tGo = c.T(101, 0);
  const folded = t > tQuiet + 1.0;
  const nw = walkKeys(t, [
    [0, 990],
    [tGo + 0.6, 990],
    [tGo + 3.6, 330],
    [99, 330],
  ]);
  const nHand = arm(t, restHand("N", 990, false), [
    [0, null],
    [tQuiet, null],
    [tQuiet + 0.5, [1120, WT - 20]],
    [tQuiet + 1.0, [1080, 600]],
    [tQuiet + 1.5, null],
  ]);
  const jHand = arm(t, restHand("J", 1380, true), [
    [0, [1295, WT - 12]],
    [tJ1 - 0.2, [1295, WT - 12]],
    [tJ1 + 0.1, null],
    [tJ2 + 0.1, null],
    [tJ2 + 0.5, [1300, 500]], // raises his own hand: “হাতেরও একটা মায়া”
    [tJ2 + 2.2, [1300, 502]],
    [tJ2 + 2.8, [1295, WT - 12]],
  ]);
  return {
    bg: "workshop",
    pal: PAL.morning,
    worktable: true,
    cam: cutCam(c, [
      [0, [1060, 450, 1.9], [1070, 446, 2.0]],
      [tHurt, [1360, 430, 2.4], [1355, 432, 2.5]],
      [tJ1 - 0.3, [1320, 445, 2.0], [1315, 442, 2.1]],
      [tQuiet, [1150, 460, 1.6], [1140, 458, 1.66]],
      [tGo + 0.5, [880, 480, 1.25], [820, 480, 1.3]],
    ]),
    bgFront: <DoorwayLife g={g} sid="sh15" />,
    actors: [
      live(
        {
          id: "N",
          x: nw.x,
          walk: nw.walk,
          walkBlend: nw.walkBlend,
          flip: nw.flip ?? false,
          ...ex<Expr>(t, [
            [0, "smile"],
            [tN + 2.2, "soft"],
            [tJ1 + 0.6, "neutral"],
            [tQuiet, "soft"],
          ]),
          ...(nw.moving
            ? {
                look: t < tGo + 1.6 ? 0.45 : -0.5,
                lookY: t < tGo + 1.6 ? 0.25 : 0.05,
              }
            : lookSwitch(t, [
                [0, L("N", 990, [1380, 330])],
                [tQuiet + 0.2, L("N", 990, [1120, WT])],
                [tGo, L("N", 990, BOARD_T)],
              ])),
          tilt: nod(t, tQuiet + 0.4, 4),
          paper: folded,
          hf: nw.moving ? null : nHand,
          op: nw.x < 380 ? clamp((nw.x - 330) / 50) : 1,
          z: "front",
        },
        t,
        8,
        nw.moving ? 0.2 : 1,
      ),
      live(
        {
          id: "J",
          x: 1380,
          flip: true,
          ...ex<Expr>(t, [
            [0, "neutral"],
            [tHurt, "bitter"],
            [tAnnoy, "stern"],
            [tQuiet + 0.8, "thinking"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 1380, [990, 330])],
            [tHurt + 0.4, L("J", 1380, [1250, WT - 10])],
            [tJ1 - 0.3, L("J", 1380, [990, 330])],
            [tJ2 + 0.4, L("J", 1380, [1300, 500])],
            [tJ2 + 2.0, L("J", 1380, [990, 330])],
            [tGo + 1.0, L("J", 1380, [nw.x, 360])],
          ]),
          lean:
            2 + take(t, tHurt, -4, 0.8) + 3 * win(t, tQuiet + 0.6, c.d, 0.8),
          tilt: 3 * ramp(t, tGo + 2.5, tGo + 3.5),
          hf: jHand,
          brush: true,
        },
        t,
        1,
      ),
    ],
    props: (
      <>
        {!folded && (
          <LayoutPaperSheet x={1125} y={WT - 18} s={0.58} showGuides />
        )}
        <SignboardV1
          x={BOARD_T[0]}
          y={BOARD_T[1]}
          s={0.46}
          ropes={false}
          paintProgress={0.9}
        />
        <PaintPotsAndTools x={1540} y={WT - 4} />
      </>
    ),
  };
};

/* SH16 — Back to work: widens the gap, pulls the matra, yellow on green, white border → admires */
export const sh16 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tGap = c.T(105, 0);
  const tMatra = c.T(105, 1);
  const tYellow = c.T(105, 2);
  const tWhite = c.T(105, 3);
  const tAdmire = c.T(105, 4);
  const sitDown = ramp(t, 0.4, 1.4);
  const paint = t < tAdmire - 0.2;
  const color = t < tWhite ? (t < tYellow ? "#ffe054" : "#ffe054") : "#f6f2e8";
  const p = jalalPaint(t, { expr: "thinking" }, !paint, color);
  const matraU = ramp(t, tMatra + 0.1, tMatra + 1.6);
  const hf = arm(t, restHand("J", 1380, true), [
    [0, [1300, WT - 30]],
    [1.2, p.hf ?? null],
    [tMatra - 0.1, p.hf ?? null],
    [tMatra + 0.1, [1235 + matraU * 150, WT - 34]],
    [tMatra + 1.6, [1235 + matraU * 150, WT - 34]],
    [tYellow, p.hf ?? null],
    [tWhite - 0.3, p.hf ?? null],
    [tWhite, strokeHand(t, [1340, WT - 6], 170, 0.4)],
    [tAdmire - 0.2, strokeHand(t, [1340, WT - 6], 170, 0.4)],
    [tAdmire + 0.6, [1430, WT - 50]],
    [99, [1430, WT - 50]],
  ]);
  return {
    bg: "workshop",
    pal: PAL.morning,
    worktable: true,
    cam: cutCam(c, [
      [0, [1320, 465, 1.9], [1330, 470, 2.0]],
      [tGap, [1320, 480, 2.05], [1330, 486, 2.2]],
      [tMatra, [1290, 580, 3.2], [1330, 580, 3.2]],
      [tYellow, [1335, 455, 1.85], [1340, 450, 1.95]],
      [tWhite, [1320, 600, 2.7], [1345, 598, 2.8]],
      [tAdmire, [1330, 470, 1.95], [1320, 460, 2.1]],
    ]),
    bgFront: <DoorwayLife g={g} sid="sh16" />,
    actors: [
      live(
        {
          ...p,
          ...ex<Expr>(t, [
            [0, "thinking"],
            [tAdmire, "smile"],
          ]),
          ...(paint
            ? L("J", 1380, hf ?? [1300, WT])
            : L("J", 1380, [1320, WT - 30])),
          lean: paint
            ? (p.lean ?? 10) * sitDown + 2
            : lerp(10, -2, ramp(t, tAdmire, tAdmire + 0.8)),
          tilt: paint ? p.tilt : -2 + nods(t, [tAdmire + 1.0], 5),
          hf,
        },
        t,
        1,
        0.3,
      ),
    ],
    props: (
      <>
        <SignboardV1
          x={1315}
          y={WT - 24}
          s={0.55}
          ropes={false}
          paintProgress={1}
        />
        <PaintPotsAndTools x={1530} y={WT - 4} openPot />
      </>
    ),
  };
};

/* SH17 — Board hung at the bookshop; two schoolkids stop: “এইডা কী লেখা রে?” / “পাতা… তারপর কী জানি!” */
export const sh17 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tEvent = c.T(111, 0);
  const tKids = c.T(113, 0);
  const tAsk = c.T(115, 0);
  const tK1 = c.T(115, 1);
  const tK2a = c.T(117, 1);
  const tK2b = c.T(117, 2);
  const hang = bounceOut(clamp((t - 0.4) / 1.6));
  const signY = lerp(212, SIGN_MOUNT_POS[1], hang);
  const jw = walkKeys(t, [
    [0, 1335],
    [2.6, 1335],
    [tEvent + 1.4, 1480],
    [99, 1480],
  ]);
  const holding = t < 2.4;
  const k1 = walkKeys(
    t,
    [
      [0, -150],
      [tKids - 0.6, -150],
      [tAsk, 860],
      [99, 860],
    ],
    46,
    0.67,
  );
  const k2 = walkKeys(
    t,
    [
      [0, -260],
      [tKids - 0.4, -260],
      [tAsk + 0.3, 740],
      [99, 740],
    ],
    46,
    0.63,
  );
  const k2Shrug = win(t, tK2b, tK2b + 1.4, 0.25);
  return {
    bg: "bazaar",
    pal: PAL.day,
    bgProps: { openShutter: true },
    cam: cutCam(c, [
      [0, [1180, 360, 1.6], [1180, 350, 1.7]],
      [tEvent, [1000, 500, 1.15], [960, 505, 1.2]],
      [tAsk, [820, 560, 1.95], [830, 555, 2.05]],
      [tK2a - 0.3, [800, 560, 2.2], [805, 556, 2.3]],
    ]),
    bgFront: <SignboardV1 x={mountX()} y={signY} s={0.92} />,
    mid: <BazaarLife g={g} density={2} />,
    actors: [
      live(
        {
          id: "K2",
          x: k2.x,
          walk: k2.walk,
          walkBlend: k2.walkBlend,
          flip: false,
          ...ex<Expr>(t, [
            [0, "smile"],
            [tAsk, "thinking"],
          ]),
          ...(k2.moving
            ? { look: 0.55, lookY: -0.05 }
            : lookSwitch(t, [
                [tAsk, L("K2", 740, sg())],
                [tK1, L("K2", 740, [860, 560])],
                [tK2a - 0.2, L("K2", 740, sg())],
                [tK2b, L("K2", 740, [860, 560])],
              ])),
          tilt: k2.moving ? 0 : -6 + shake(t, tK2b + 0.1, 0.15) * 10,
          hf:
            k2Shrug > 0.01
              ? [740 + 70 * k2Shrug, 930 - 300 - 30 * k2Shrug]
              : null,
          hr:
            k2Shrug > 0.01
              ? [740 - 60 * k2Shrug, 930 - 300 - 30 * k2Shrug]
              : null,
        },
        t,
        21,
        k2.moving ? 0.2 : 1,
      ),
      live(
        {
          id: "K1",
          x: k1.x,
          walk: k1.walk,
          walkBlend: k1.walkBlend,
          flip: false,
          ...ex<Expr>(t, [
            [0, "smile"],
            [tAsk, "thinking"],
          ]),
          ...(k1.moving
            ? { look: 0.5, lookY: 0 }
            : lookSwitch(t, [
                [tAsk, L("K1", 860, sg())],
                [tK1 + 0.6, L("K1", 860, [740, 560])],
                [tK2a, L("K1", 860, [740, 560])],
                [tK2b + 1.2, L("K1", 860, sg())],
              ])),
          tilt: k1.moving ? 0 : -8,
          hf:
            !k1.moving && t > tK1 - 0.3 && t < tK1 + 1.6
              ? pointTo(t, tK1 - 0.3, [900, 720], [960, 520], 1.2, 0.4)
              : null,
          z: "front",
        },
        t,
        22,
        k1.moving ? 0.2 : 1,
      ),
      live(
        {
          id: "J",
          x: jw.x,
          walk: jw.walk,
          walkBlend: jw.walkBlend,
          flip: jw.moving ? false : true,
          ...ex<Expr>(t, [
            [0, "neutral"],
            [2.4, "smile"],
          ]),
          ...(holding
            ? L("J", 1335, sg())
            : jw.moving
              ? { look: 0.5, lookY: -0.05 }
              : lookSwitch(t, [
                  [tEvent + 1.4, L("J", 1480, sg())],
                  [tKids + 1.5, L("J", 1480, [860, 560])],
                ])),
          hf: holding
            ? [1282, signY + 30]
            : jw.moving
              ? null
              : wipeHand(t, [1420, 700], 30, 1.4),
          hr: holding ? [1300, signY + 75] : jw.moving ? null : [1440, 708],
          tilt: holding ? -6 : 0,
          z: "front",
        },
        t,
        1,
      ),
    ],
  };
};

/* SH18 — Jalal calls from afar; the boy comes, stares wide-eyed, asks “আপনে কি গাছের দোকান দিছেন?” → smile freezes (hold) */
export const sh18 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tCall = c.T(119, 1);
  const tCome = c.T(121, 0);
  const tStare = c.T(123, 0);
  const tAsk = c.T(123, 1);
  const tEnd = c.E(123, 2);
  const k1 = walkKeys(
    t,
    [
      [0, 860],
      [tCome, 860],
      [tCome + 1.8, 1290],
      [99, 1290],
    ],
    46,
    0.67,
  );
  const jLook = lookSwitch(t, [
    [0, L("J", 1480, [860, 560])],
    [tCome + 0.5, L("J", 1480, [k1.x, 600])],
    [tCome + 1.9, L("J", 1480, [1290, 620])],
    [tEnd + 0.6, L("J", 1480, sg())],
  ]);
  return {
    bg: "bazaar",
    pal: PAL.day,
    bgProps: { openShutter: true },
    cam: cutCam(c, [
      [0, [1400, 440, 2.1], [1410, 436, 2.2]],
      [tCome, [1100, 520, 1.3], [1180, 515, 1.42]],
      [tStare, [1300, 560, 2.05], [1300, 555, 2.15]],
      [tAsk - 0.2, [1330, 560, 1.95], [1335, 556, 2.0]],
      [tEnd + 0.1, [1415, 500, 1.9], [1420, 496, 1.98]],
    ]),
    bgFront: <SignboardV1 x={mountX()} y={SIGN_MOUNT_POS[1]} s={0.92} />,
    mid: <BazaarLife g={g} density={1} />,
    actors: [
      live(
        {
          id: "K2",
          x: 740,
          flip: false,
          expr: "thinking",
          ...lookSwitch(t, [
            [0, L("K2", 740, sg())],
            [tCall + 0.3, L("K2", 740, [1480, 330])],
            [tCome + 0.6, L("K2", 740, [k1.x, 600])],
            [tStare + 1, L("K2", 740, sg())],
          ]),
          tilt: -5,
        },
        t,
        21,
      ),
      live(
        {
          id: "K1",
          x: k1.x,
          walk: k1.walk,
          walkBlend: k1.walkBlend,
          flip: false,
          ...ex<Expr>(t, [
            [0, "thinking"],
            [tCall + 0.4, "surprised"],
            [tCome, "neutral"],
            [tStare + 0.6, "surprised"],
          ]),
          ...(k1.moving
            ? { look: 0.5, lookY: -0.1 }
            : lookSwitch(t, [
                [0, L("K1", 860, sg())],
                [tCall + 0.3, L("K1", 860, [1480, 330])],
                [tCome + 1.9, L("K1", 1290, [1480, 330])],
                [tStare, L("K1", 1290, sg())],
                [tAsk - 0.2, L("K1", 1290, [1480, 330])],
              ])),
          tilt: k1.moving ? 0 : t > tStare && t < tAsk ? -9 : -3,
          z: "front",
        },
        t,
        22,
        k1.moving ? 0.2 : 1,
      ),
      live(
        {
          id: "J",
          x: 1480,
          flip: true,
          ...ex<Expr>(t, [
            [0, "smile"],
            [tEnd + 0.3, "sad"],
          ]),
          ...jLook,
          lean: 2 + take(t, tEnd + 0.33, -3, 0.6) + sigh(t, tEnd + 1.6, 3, 2),
          // freeze: no micro-motion for ~11 frames after the punchline
          hf: t > tCall - 0.2 && t < tCall + 1.4 ? [1400, 560] : null,
          z: "front",
        },
        t,
        1,
        t > tEnd && t < tEnd + 0.37 ? 0 : 1,
      ),
    ],
  };
};

/* SH19 — “ক্যান বাবা? …” → boy shakes head: leaves visible, name not → kids run off → Jalal's realization */
export const sh19 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tShake = c.T(129, 0);
  const tK1 = c.T(131, 1);
  const tK2 = c.T(131, 2);
  const tSilent = c.T(133, 0);
  const tThink = c.T(135, 0);
  const tTeach = c.T(135, 2);
  const k1 = walkKeys(
    t,
    [
      [0, 1290],
      [tSilent + 0.4, 1290],
      [tSilent + 2.4, 820],
      [tSilent + 6.0, -200],
    ],
    52,
    0.67,
  );
  const k2 = walkKeys(
    t,
    [
      [0, 740],
      [tSilent + 1.6, 740],
      [tSilent + 5.4, -220],
    ],
    52,
    0.63,
  );
  const k1Point =
    !k1.moving && t > tK1 && t < tK2 + 1.3
      ? pointTo(t, tK1, [1330, 720], [1250, 470], tK2 - tK1 + 0.6, 0.4)
      : null;
  return {
    bg: "bazaar",
    pal: PAL.day,
    bgProps: { openShutter: true },
    cam: cutCam(c, [
      [0, [1400, 545, 1.95], [1400, 540, 2.05]],
      [tShake, [1300, 560, 2.05], [1300, 556, 2.15]],
      [tK2 - 0.1, [985, 242, 2.9], [985, 242, 3.05]],
      [tSilent, [1250, 470, 1.55], [1200, 470, 1.5]],
      [tThink, [1470, 420, 2.4], [1470, 430, 2.9]],
    ]),
    bgFront: (
      <SignboardV1
        x={mountX()}
        y={SIGN_MOUNT_POS[1]}
        s={0.92}
        distanceBlur={t > tK2 - 0.1 && t < tSilent ? 0.65 : 0.1}
      />
    ),
    mid: <BazaarLife g={g} density={1} />,
    actors: [
      ...(k2.x > -200
        ? [
            live(
              {
                id: "K2" as const,
                x: k2.x,
                walk: k2.walk,
                walkBlend: k2.walkBlend,
                flip: k2.moving ? true : false,
                expr: "smile" as Expr,
                ...(k2.moving
                  ? { look: -0.5, lookY: 0 }
                  : L("K2", 740, [1290, 600])),
              },
              t,
              21,
              k2.moving ? 0.2 : 1,
            ),
          ]
        : []),
      ...(k1.x > -180
        ? [
            live(
              {
                id: "K1" as const,
                x: k1.x,
                walk: k1.walk,
                walkBlend: k1.walkBlend,
                flip: k1.moving ? true : false,
                ...ex<Expr>(t, [
                  [0, "neutral"],
                  [tK1, "thinking"],
                  [tSilent + 0.4, "smile"],
                ]),
                ...(k1.moving
                  ? { look: -0.5, lookY: 0 }
                  : lookSwitch(t, [
                      [0, L("K1", 1290, [1480, 330])],
                      [tK1 + 0.3, L("K1", 1290, sg())],
                      [tK2 + 0.8, L("K1", 1290, [1480, 330])],
                    ])),
                look:
                  (k1.moving
                    ? -0.5
                    : t > tK1 + 0.3 && t < tK2 + 0.8
                      ? L("K1", 1290, sg()).look
                      : L("K1", 1290, [1480, 330]).look) +
                  shake(t, tShake + 0.1, 0.3, 1.1, 2),
                hf: k1Point,
                z: "front" as const,
              },
              t,
              22,
              k1.moving ? 0.2 : 1,
            ),
          ]
        : []),
      live(
        {
          id: "J",
          x: 1480,
          flip: true,
          ...ex<Expr>(t, [
            [0, "worried"],
            [tShake + 0.4, "sad"],
            [tTeach, "thinking"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 1480, [1290, 620])],
            [tK1 + 0.6, L("J", 1480, sg())],
            [tK2 + 0.6, L("J", 1480, [1290, 620])],
            [tSilent + 0.6, L("J", 1480, [k1.x, 640])],
            [tThink, L("J", 1480, sg())],
          ]),
          lean: 5 + sigh(t, tSilent + 0.2, 4, 2.2),
          tilt: 5 + 3 * ramp(t, tTeach, tTeach + 2),
          // “বইয়ের দোকান মনে হয় না?” — palm-up questioning hand at waist height, clear of the boy's face
          hf: arm(t, restHand("J", 1480, true), [
            [0, null],
            [1.5, null],
            [2.1, [1392, 636]],
            [3.9, [1388, 630]],
            [4.5, null],
          ]),
          hr: arm(t, restHand("J", 1480, true, true), [
            [0, null],
            [tTeach - 0.2, null],
            [tTeach + 0.8, [1466, 418]], // slow thoughtful head-scratch
            [99, [1468, 420]],
          ]),

          z: "front",
        },
        t,
        1,
      ),
    ],
  };
};

/* SH20 — Late afternoon: Tania returns, hesitates, asks to fix the board; Jalal goes silent */
export const sh20 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tHes = c.T(143, 0);
  const tT1 = c.T(143, 1);
  const tJ = c.T(145, 1);
  const tT2 = c.T(147, 1);
  const tSilent = c.T(149, 0);
  const tT3 = c.T(151, 1);
  const tFind = c.T(151, 2);
  const tw = walkKeys(t, [
    [0, 260],
    [0.3, 260],
    [2.8, 900],
    [99, 900],
  ]);
  const fidget = win(t, tHes, tT1 + 0.2, 0.4);
  return {
    bg: "bazaar",
    pal: PAL.afternoon,
    bgProps: { openShutter: true, dusk: true },
    cam: cutCam(c, [
      [0, [900, 500, 1.2], [960, 495, 1.25]],
      [tHes, [930, 440, 2.1], [935, 436, 2.2]],
      [tJ - 0.5, [1200, 430, 2.2], [1195, 432, 2.3]],
      [tT2 - 0.3, [1050, 440, 1.8], [1060, 436, 1.9]],
      [tSilent, [1200, 430, 2.4], [1200, 436, 2.55]],
      [tT3 - 0.4, [940, 440, 2.0], [945, 436, 2.1]],
      [tFind + 1.0, [1050, 430, 1.75], [1060, 425, 1.85]],
    ]),
    bgFront: (
      <>
        <SignboardV1 x={mountX()} y={SIGN_MOUNT_POS[1]} s={0.92} />
        <BazaarLife g={g} density={1} />
      </>
    ),
    actors: [
      live(
        {
          id: "T",
          x: tw.x,
          walk: tw.walk,
          walkBlend: tw.walkBlend,
          flip: false,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tHes, "worried"],
          ]),
          ...(tw.moving
            ? { look: 0.55, lookY: 0 }
            : lookSwitch(t, [
                [2.8, L("T", 900, [1185, 330])],
                [tHes + 0.2, L("T", 900, [1000, 760])],
                [tT1 - 0.2, L("T", 900, [1185, 330])],
                [tT2 + 0.9, L("T", 900, sg())],
                [tT2 + 2.2, L("T", 900, [1185, 330])],
                [tFind + 0.4, L("T", 900, sg())],
                [tFind + 1.8, L("T", 900, [1185, 330])],
              ])),
          hf: fidget > 0.01 ? [960 + Math.sin(t * 2.6) * 6, 640] : null,
          hr: fidget > 0.01 ? [950, 646] : null,
          tilt: fidget * 4,
          notebook: true,
          z: "front",
        },
        t,
        6,
        tw.moving ? 0.2 : 1,
      ),
      live(
        {
          id: "J",
          x: 1185,
          flip: true,
          ...ex<Expr>(t, [
            [0, "neutral"],
            [tJ - 0.4, "soft"],
            [tT2 + 1.4, "sad"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 1185, [1150, 700])],
            [0.8, L("J", 1185, [tw.x, 340])],
            [2.9, L("J", 1185, [900, 330])],
            [tSilent, L("J", 1185, [1050, 760])],
            [tT3 + 0.2, L("J", 1185, [900, 330])],
            [tFind + 0.5, L("J", 1185, sg())],
            [tFind + 2.2, L("J", 1185, [1050, 760])],
          ]),
          lean:
            4 +
            4 * ramp(t, tSilent, tSilent + 1) +
            sigh(t, tSilent + 0.3, 3, 2),
          tilt: 4 * ramp(t, tSilent, tSilent + 1),
          hf: t < 1.0 ? wipeHand(t, [1150, 700], 30, 1.3) : null,
          hr: t < 1.0 ? [1130, 706] : null,
          brush: true,
          z: "front",
        },
        t,
        1,
      ),
    ],
    props: (
      <>
        <BookStack x={1035} y={638} s={1.05} />
      </>
    ),
  };
};

/* SH21 — Jalal snaps; Tania's surprise; she quietly arranges books; her wisdom; Jalal steps out — Nabil at the corner */
export const sh21 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tJ1 = c.T(153, 1);
  const tJ2 = c.T(153, 2);
  const tSurp = c.T(155, 0);
  const tT1 = c.T(157, 1);
  const tNoAns = c.T(159, 0);
  const tBooks = c.T(161, 0);
  const tT2 = c.T(163, 1);
  const tT3 = c.T(163, 2);
  const tT4 = c.T(163, 3);
  const tOut = c.T(165, 0);
  const tSee = c.T(167, 0);
  const jw = walkKeys(t, [
    [0, 1290],
    [tOut + 0.2, 1290],
    [tOut + 2.4, 1470],
    [99, 1470],
  ]);
  const turnedAway = t > tNoAns && t < tT2 + 1.0;
  const jFlip = jw.moving ? false : t > tOut ? true : !turnedAway;
  const tw = walkKeys(t, [
    [0, 900],
    [tBooks + 0.2, 900],
    [tBooks + 1.2, 960],
    [99, 960],
  ]);
  const arranging = t > tBooks + 1.2 && t < tT2 - 0.3;
  const jHand = arm(t, restHand("J", 1290, true, true), [
    [0, null],
    [tJ1 + 0.4, null],
    [tJ1 + 0.8, [1200, 300]], // jabs toward the board above
    [tJ2 + 0.8, [1200, 302]],
    [tJ2 + 1.4, null],
  ]);
  return {
    bg: "bazaar",
    pal: PAL.afternoon,
    bgProps: { openShutter: true, dusk: true },
    cam: cutCam(c, [
      [0, [1200, 435, 2.0], [1205, 430, 2.12]],
      [tSurp, [930, 440, 2.2], [935, 436, 2.3]],
      [tNoAns, [1060, 450, 1.75], [1070, 446, 1.82]],
      [tBooks, [1000, 520, 1.9], [1010, 520, 2.0]],
      [tT2 - 0.3, [990, 440, 2.05], [995, 436, 2.15]],
      [tT4, [1270, 440, 2.3], [1275, 444, 2.45]],
      [tOut, [1150, 480, 1.35], [1230, 480, 1.4]],
      [tSee, [660, 480, 1.46], [520, 470, 1.62]],
    ]),
    bgFront: (
      <>
        <SignboardV1 x={mountX()} y={SIGN_MOUNT_POS[1]} s={0.92} />(
        <>
          <BazaarLife g={g} density={1} />
          <Passer
            t={t}
            g={g}
            id="N"
            keys={[
              [0, 230],
              [99, 230],
            ]}
            y={760}
            scale={0.6}
            seed={81}
            look={0.6}
            extra={{
              lookY: -0.3,
              paper: true,
              expr: "thinking",
              tilt: -5 + Math.sin(t * 0.6) * 2,
            }}
          />
        </>
        )
      </>
    ),
    actors: [
      live(
        {
          id: "T",
          x: tw.x,
          walk: tw.walk,
          walkBlend: tw.walkBlend,
          flip: false,
          ...ex<Expr>(t, [
            [0, "worried"],
            [tSurp, "surprised"],
            [tT1 - 0.2, "sad"],
            [tBooks, "thinking"],
            [tT2, "soft"],
          ]),
          ...(arranging
            ? L("T", 960, [1035, 630])
            : lookSwitch(t, [
                [0, L("T", 900, [1290, 330])],
                [tT2 - 0.3, L("T", 960, [1290, 330])],
                [tOut + 0.3, L("T", 960, [1470, 330])],
              ])),
          lean: take(t, tSurp, -5, 0.8) + (arranging ? 9 : 0),
          tilt: arranging ? 6 : 0,
          hf: arranging ? wipeHand(t, [1032, 630], 36, 2.4) : null,
          hr: arranging ? [1050, 628] : null,
          notebook: !arranging,
        },
        t,
        6,
      ),
      live(
        {
          id: "J",
          x: jw.x,
          walk: jw.walk,
          walkBlend: jw.walkBlend,
          flip: jFlip,
          ...ex<Expr>(t, [
            [0, "angry"],
            [tJ2 + 1.2, "bitter"],
            [tNoAns, "stern"],
            [tT3, "thinking"],
            [tOut, "soft"],
            [tSee + 0.6, "thinking"],
          ]),
          ...(jw.moving
            ? { look: 0.5, lookY: 0.05 }
            : t > tSee
              ? L("J", 1470, [230, 440])
              : turnedAway
                ? lookSwitch(t, [
                    [tNoAns, { look: 0.45, lookY: 0.35 }],
                    [tT3, { look: 0.1, lookY: 0.2 }],
                  ])
                : lookSwitch(t, [
                    [0, L("J", 1290, [900, 330])],
                    [tJ1 + 0.5, L("J", 1290, sg())],
                    [tJ2 + 0.4, L("J", 1290, [900, 330])],
                    [tT2 + 1.0, L("J", 1290, [960, 330])],
                  ])),
          lean: -2 * win(t, tJ1, tJ2 + 1) + sigh(t, tT4 + 1.4, 4, 2.2),
          tilt: turnedAway ? 4 : 0,
          hr: jHand,
          z: "front",
        },
        t,
        1,
      ),
    ],
    props: (
      <>
        <BookStack x={1035} y={638} s={1.05} />
        {t > tBooks + 3 && <BookStack x={1095} y={638} s={0.9} />}
      </>
    ),
  };
};

/* SH22 — Night courtyard: sleepless; silence, fireflies, a distant TV, the ducks asleep */
export const sh22 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tSit = c.T(173, 0);
  const tQuiet = c.T(175, 0);
  const tTv = c.T(175, 1);
  const tDucks = c.T(175, 2);
  return {
    bg: "courtyard",
    pal: PAL.night,
    cam: cutCam(c, [
      [0, [880, 540, 1.22], [840, 530, 1.32]],
      [tSit, [800, 600, 2.0], [800, 596, 2.1]],
      [tQuiet, [960, 500, 1.1], [980, 495, 1.14]],
      [tTv, [1500, 380, 2.0], [1510, 384, 2.1]],
      [tDucks, [345, 728, 2.7], [355, 726, 2.8]],
    ]),
    bgFront: (
      <>
        <TvGlow x={1465} y={365} w={110} h={125} t={g} on={1} />
        <SleepingDucks x={215} y={772} t={g} s={pz(772, "courtyard") * 2.2} />
        <NightLife g={g} />
      </>
    ),
    actors: [
      live(
        {
          id: "J",
          x: 730,
          y: 930,
          sit: 133,
          flip: false,
          ...ex<Expr>(t, [
            [0, "sad"],
            [tQuiet, "thinking"],
          ]),
          ...lookSwitch(t, [
            [0, { look: 0.3, lookY: -0.55 }],
            [tSit, { look: 0.15, lookY: 0.5 }],
            [tQuiet + 0.5, { look: -0.2, lookY: -0.2 }],
            [tTv, { look: 0.7, lookY: -0.2 }],
            [tDucks, { look: -0.6, lookY: 0.2 }],
          ]),
          lean: 9 + sigh(t, 1.0, 4, 2.4),
          tilt: -4,
          hf: [842, 736],
          hr: [812, 746],
          z: "front",
        },
        t,
        1,
      ),
    ],
    props: <LyingBrush x={915} y={781} />,
  };
};

/* SH23 — The old brush: memories of opening days (workshop flashback) → empty present → picks it up → the question */
export const sh23 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tThis = c.T(179, 0);
  const memA = c.T(181, 0) - 0.3;
  const tTeaCall = c.T(181, 2);
  const memB = c.T(183, 0) - 0.2;
  const tGone = c.T(183, 1);
  const tPick = c.T(185, 0);
  const tSteady = c.T(187, 1);
  const tNoOne = c.T(187, 2);
  const tAsk = c.T(189, 0);
  const tNoAns = c.T(191, 0);
  if (t > memA && t < memB) {
    const tm = t - memA;
    const p = jalalPaint(
      tm,
      { expr: "smile", lean: 6 },
      t > tTeaCall - 0.3,
      "#ffe054",
    );
    const x1 = walkKeys(t, [
      [0, -200],
      [memA + 2.0, -200],
      [memA + 4.6, 900],
      [99, 900],
    ]);
    const beckon = t > tTeaCall ? Math.sin((t - tTeaCall) * 7) * 22 : 0;
    return {
      bg: "workshop",
      pal: PAL.memory,
      worktable: true,
      cam: cutCam(c, [
        [0, [1310, 480, 1.95], [1335, 470, 2.15]],
        [memA + 3.5, [1100, 480, 1.4], [1120, 475, 1.45]],
      ]),
      bgFront: <DoorwayLife g={g} sid="sh23" />,
      actors: [
        live(
          {
            ...p,
            ...(t > tTeaCall - 0.3 ? L("J", 1380, [900, 330]) : {}),
            tilt: (p.tilt ?? 0) + nods(t, [tTeaCall + 1.0], 5),
          },
          t,
          1,
          0.5,
        ),
        live(
          {
            id: "X1",
            x: x1.x,
            walk: x1.walk,
            walkBlend: x1.walkBlend,
            flip: false,
            expr: "smile",
            ...(x1.moving
              ? { look: 0.5, lookY: 0 }
              : L("X1", 900, [1380, 330])),
            hf: t > tTeaCall ? [990 + beckon * 0.3, 470 + beckon] : null,
          },
          t,
          11,
          x1.moving ? 0.2 : 1,
        ),
      ],
      props: (
        <>
          <PaintPotsAndTools x={1520} y={WT - 4} />
          <TeaGlass x={1155} y={WT - 6} steam={1} />
        </>
      ),
    };
  }
  const holding = t > tPick + 0.8;
  const hf = arm(
    t,
    [842, 736],
    [
      [0, [842, 736]],
      [tPick, [842, 736]],
      [tPick + 0.8, [915, 772]],
      [tPick + 1.8, [872, 648]],
      [tSteady, [876, 640]],
      [tNoOne + 1.0, [860, 690]],
      [tAsk, [860, 690]],
      [tNoAns, [842, 720]],
      [99, [842, 720]],
    ],
  );
  return {
    bg: "courtyard",
    pal: PAL.night,
    cam: cutCam(c, [
      [0, [905, 760, 3.0], [915, 758, 3.15]],
      [tThis, [820, 600, 2.2], [810, 590, 2.35]],
      [memB, [800, 520, 1.6], [790, 515, 1.7]],
      [tPick, [845, 610, 2.3], [835, 585, 2.42]],
      [tNoOne, [800, 520, 2.1], [795, 510, 2.3]],
      [tNoAns, [880, 480, 1.25], [880, 470, 1.35]],
    ]),
    bgFront: <NightLife g={g} />,
    actors: [
      live(
        {
          id: "J",
          x: 730,
          y: 930,
          sit: 133,
          flip: false,
          ...ex<Expr>(t, [
            [0, "sad"],
            [tThis, "soft"],
            [memB, "sad"],
            [tSteady, "thinking"],
            [tNoOne, "sad"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 730, [915, 781], 930, 1, 133)],
            [memB + 0.6, { look: -0.3, lookY: 0.1 }],
            [tPick - 0.4, L("J", 730, [915, 781], 930, 1, 133)],
            [tPick + 1.4, L("J", 730, hf ?? [872, 648], 930, 1, 133)],
            [tAsk, { look: 0.4, lookY: -0.4 }],
            [tNoAns, { look: 0.2, lookY: -0.6 }],
          ]),
          lean: 8 + sigh(t, tGone, 4, 2.2) + sigh(t, tNoAns + 0.2, 5, 2.4),
          tilt: 6 - 10 * ramp(t, tNoAns, tNoAns + 1.2),
          hf,
          hr: [812, 746],
          brush: holding,
          brushPaint: "#265c3a",
          z: "front",
        },
        t,
        1,
      ),
    ],
    props: !holding ? <LyingBrush x={915} y={781} /> : undefined,
  };
};

/* SH24 — Next morning: Nabil comes in; Jalal calls him over — “বাবা, একটা কথা জিগাই?” — “কন চাচা।” */
export const sh24 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tCall = c.T(197, 0);
  const tJ = c.T(197, 1);
  const tN = c.T(199, 1);
  const nw = walkKeys(t, [
    [0, 200],
    [0.4, 200],
    [3.6, 700],
    [tCall + 0.6, 700],
    [tJ + 1.6, 960],
    [99, 960],
  ]);
  return {
    bg: "workshop",
    pal: PAL.morning,
    worktable: true,
    cam: cutCam(c, [
      [0, [900, 480, 1.2], [960, 476, 1.28]],
      [tCall, [1340, 440, 2.2], [1335, 438, 2.3]],
      [tJ + 1.2, [1100, 460, 1.5], [1110, 456, 1.58]],
    ]),
    bgFront: <DoorwayLife g={g} sid="sh24" />,
    actors: [
      live(
        {
          id: "N",
          x: nw.x,
          walk: nw.walk,
          walkBlend: nw.walkBlend,
          flip: false,
          expr: "soft",
          ...(nw.moving
            ? { look: 0.55, lookY: 0.05 }
            : lookSwitch(t, [
                [0, { look: 0.3, lookY: 0.1 }],
                [tCall + 0.3, L("N", nw.x, [1360, 330])],
              ])),
          tilt: nod(t, tN - 0.3, 5),
          paper: true,
          z: "front",
        },
        t,
        8,
        nw.moving ? 0.2 : 1,
      ),
      live(
        {
          id: "J",
          x: 1360,
          flip: true,
          ...ex<Expr>(t, [
            [0, "thinking"],
            [tCall, "soft"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 1360, [1290, WT])],
            [1.6, L("J", 1360, [nw.x, 330])],
          ]),
          lean: lerp(8, 1, ramp(t, 1.2, 2.6)),
          hf: arm(t, restHand("J", 1360, true), [
            [0, wipeHand(t, [1290, WT - 10], 34, 1.4)],
            [1.4, [1290, WT - 10]],
            [tCall - 0.1, [1290, WT - 10]],
            [tCall + 0.3, [1230, 470 + Math.sin(t * 8) * 14]], // beckoning
            [tJ - 0.1, [1230, 470 + Math.sin(t * 8) * 14]],
            [tJ + 0.2, null],
          ]),
          brush: true,
        },
        t,
        1,
      ),
    ],
    props: <PaintPotsAndTools x={1520} y={WT - 4} />,
  };
};

/* SH25 — Jalal asks how to fix it; Nabil smiles and explains spacing on the layout */
export const sh25 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tJ = c.T(201, 1);
  const tJ2 = c.T(201, 2);
  const tSmile = c.T(203, 0);
  const tN = c.T(205, 1);
  const tN2 = c.T(205, 2);
  const placed = t > 1.2;
  const gapU = ((t - tN) * 0.5) % 1;
  const nHand = arm(t, restHand("N", 980, false), [
    [0, [1050, 560]],
    [1.2, [1150, WT - 20]],
    [1.8, null],
    [tN, null],
    [
      tN + 0.4,
      [1100 + gapU * 110, WT - 16 - Math.abs(Math.sin(gapU * Math.PI * 4)) * 8],
    ],
    [tN2 + 1.2, [1100 + gapU * 110, WT - 16]],
    [tN2 + 1.6, null],
  ]);
  return {
    bg: "workshop",
    pal: PAL.morning,
    worktable: true,
    cam: cutCam(c, [
      [0, [1340, 440, 2.1], [1335, 438, 2.2]],
      [tSmile, [1000, 440, 2.2], [1005, 436, 2.3]],
      [tN + 0.6, [1160, 590, 2.8], [1180, 585, 2.95]],
      [tN + 3.6, [1090, 455, 2.05], [1095, 450, 2.15]],
      [tN2, [1185, 455, 1.88], [1195, 450, 1.98]],
    ]),
    bgFront: <DoorwayLife g={g} sid="sh25" />,
    actors: [
      live(
        {
          id: "N",
          x: 980,
          flip: false,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tSmile, "smile"],
          ]),
          ...lookSwitch(t, [
            [0, L("N", 980, [1360, 330])],
            [tN + 0.4, L("N", 980, [1150, WT])],
            [tN2, L("N", 980, [1360, 330])],
          ]),
          lean: t > tN && t < tN2 + 1.2 ? 8 : 2,
          paper: !placed,
          hf: nHand,
          z: "front",
        },
        t,
        8,
      ),
      live(
        {
          id: "J",
          x: 1360,
          flip: true,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tN, "thinking"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 1360, [980, 330])],
            [tN + 0.5, L("J", 1360, [1150, WT])],
            [tN2 + 0.4, L("J", 1360, [980, 330])],
          ]),
          lean: t > tN ? 10 : 3,
          tilt:
            (t > tN ? 6 : 0) +
            nods(t, [tJ2 + 1.6, tN + 2.0, tN + 4.2, tN2 + 0.4, tN2 + 1.6], 5),
          hf: t > tJ - 0.1 && t < tJ2 + 1.6 ? null : [1290, WT - 12],
          brush: true,
        },
        t,
        1,
      ),
    ],
    props: (
      <>
        {placed && <LayoutPaperSheet x={1155} y={WT - 18} s={0.7} showGuides />}
        <PaintPotsAndTools x={1520} y={WT - 4} />
      </>
    ),
  };
};

/* SH26 — The leaf design stays; Jalal sees Nabil anew; hands him the old brush; potato-sack leaf; laughter fills the shop */
export const sh26 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tJ = c.T(207, 1);
  const tN = c.T(209, 1);
  const tN2 = c.T(209, 2);
  const tLook = c.T(211, 0);
  const tGive = c.T(217, 0);
  const tJ2 = c.T(217, 1);
  const tHold = c.T(219, 0);
  const tTooMuch = c.T(219, 1);
  const tJlaugh = c.T(221, 0);
  const tNlaugh = c.T(223, 0);
  const tRoom = c.T(225, 0);
  const contact = tGive + 0.9;
  const release = tGive + 1.5;
  const nHasBrush = t > release;
  const blobbed = t > tTooMuch + 1.1;
  const meet: V2 = [1180, 545];
  const jHand = arm(t, restHand("J", 1360, true), [
    [0, [1290, WT - 12]],
    [tJ - 0.1, [1290, WT - 12]],
    [tJ + 0.2, null],
    [tN, null],
    [tN + 0.3, [1290, WT - 12]],
    [tGive - 0.1, [1290, WT - 12]],
    [contact, meet],
    [release + 0.2, meet],
    [release + 0.7, null],
    [tJ2 + 0.6, null],
    [tJ2 + 1.0, [1200, WT - 18]], // points at the leaf tip
    [tHold, [1200, WT - 18]],
    [tHold + 0.4, [1290, WT - 12]],
  ]);
  const nHand = arm(t, restHand("N", 990, false), [
    [0, null],
    [tN2 - 0.2, null],
    [tN2 + 0.3, [1140, WT - 20]],
    [tN2 + 3.4, [1145, WT - 20]],
    [tN2 + 3.9, null],
    [tGive + 0.2, null],
    [contact, [meet[0] - 8, meet[1] + 4]],
    [release + 0.6, [1080, 560]],
    [tHold, [1080, 560]],
    [tHold + 0.7, [1110, WT - 30]], // dips into the pot
    [tTooMuch, [1110, WT - 26]],
    [tTooMuch + 0.4, [1160, WT - 20]],
    [tTooMuch + 1.1, [1185, WT - 22]],
    [tJlaugh + 0.3, [1100, 580]],
    [99, [1100, 580]],
  ]);
  return {
    bg: "workshop",
    pal: PAL.morning,
    worktable: true,
    cam: cutCam(c, [
      [0, [1330, 440, 2.15], [1325, 436, 2.25]],
      [tN - 0.3, [1020, 445, 2.1], [1025, 442, 2.2]],
      [tLook, [1180, 450, 1.85], [1180, 446, 1.92]],
      [tLook + 2.6, [955, 430, 2.6], [955, 434, 2.75]],
      [tGive, [1185, 520, 2.4], [1190, 518, 2.5]],
      [tJ2 - 0.2, [1185, 455, 1.95], [1185, 450, 2.05]],
      [tHold - 0.1, [1170, 580, 2.8], [1180, 576, 2.95]],
      [tTooMuch + 1.2, [1020, 440, 2.35], [1020, 444, 2.45]],
      [tJlaugh, [1180, 450, 1.85], [1180, 446, 1.95]],
      [tRoom, [980, 490, 1.15], [960, 492, 1.08]],
    ]),
    bgFront: <DoorwayLife g={g} sid="sh26" />,
    actors: [
      live(
        {
          id: "N",
          x: 990,
          flip: false,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tN, "smile"],
            [tHold, "thinking"],
            [tTooMuch + 1.0, "surprised"],
            [tNlaugh - 0.2, "smile"],
          ]),
          ...lookSwitch(t, [
            [0, L("N", 990, [1380, 330])],
            [tN2 + 0.2, L("N", 990, [1150, WT])],
            [tN2 + 3.6, L("N", 990, [1380, 330])],
            [tGive + 0.3, L("N", 990, meet)],
            [release + 0.4, L("N", 990, [1380, 330])],
            [tHold, L("N", 990, [1150, WT])],
            [tJlaugh, L("N", 990, [1380, 330])],
          ]),
          lean:
            (t > tHold && t < tJlaugh ? 11 : 3) +
            laugh(t, tNlaugh, 2.2, 2.6) * 0.8,
          tilt: laugh(t, tNlaugh, 2.4, 3) + laugh(t, tRoom, 2.0, 2.4),
          hf: nHand,
          brush: nHasBrush,
          brushPaint: "#2e7045",
          z: "front",
        },
        t,
        8,
      ),
      live(
        {
          id: "J",
          x: 1360,
          flip: true,
          ...ex<Expr>(t, [
            [0, "worried"],
            [tN + 0.6, "surprised"],
            [tLook, "soft"],
            [tJlaugh - 0.2, "smile"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 1360, [990, 330])],
            [tN2 + 0.3, L("J", 1360, [1140, WT])],
            [tLook, L("J", 1360, [990, 330])],
            [tGive + 0.2, L("J", 1360, meet)],
            [release + 0.4, L("J", 1360, [990, 330])],
            [tJ2 + 0.6, L("J", 1360, [1200, WT])],
            [tJlaugh, L("J", 1360, [990, 330])],
          ]),
          lean: 3 + laugh(t, tJlaugh, 1.6, 2) + laugh(t, tRoom, 2.2, 2.4) * 0.6,
          tilt:
            nods(t, [tLook + 1.5], 4) +
            laugh(t, tJlaugh, 1.8, 3) +
            laugh(t, tRoom + 0.3, 2.2, 2.6),
          hf: jHand,
          brush: !nHasBrush,
          brushPaint: "#2e7045",
        },
        t,
        1,
      ),
    ],
    props: (
      <>
        <LayoutPaperSheet
          x={1160}
          y={WT - 18}
          s={0.68}
          showGuides
          potatoLeafBlob={blobbed}
        />
        <PaintPotsAndTools x={1520} y={WT - 4} openPot />
        <PaintPotsAndTools x={1075} y={WT - 4} s={0.6} openPot />
      </>
    ),
  };
};

/* SH27 — Working together: Nabil measures with the ruler; Jalal chalks the grid on Board V2 */
export const sh27 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tRuler = c.T(231, 0);
  const tSizes = c.T(231, 1);
  const rulerX = 1135 + ((t * 0.35) % 1) * 90;
  return {
    bg: "workshop",
    pal: PAL.morning,
    worktable: true,
    cam: cutCam(c, [
      [0, [1220, 480, 1.58], [1240, 470, 1.72]],
      [tRuler, [1150, 590, 2.6], [1170, 586, 2.7]],
      [tSizes, [1290, 490, 2.15], [1285, 486, 2.28]],
    ]),
    bgFront: <DoorwayLife g={g} sid="sh27" />,
    actors: [
      live(
        {
          id: "N",
          x: 990,
          flip: false,
          expr: "soft",
          ...lookSwitch(t, [
            [0, L("N", 990, [1410, 330])],
            [1.2, L("N", 990, [1175, WT])],
            [tSizes + 2.5, L("N", 990, [1300, WT])],
          ]),
          lean: 8,
          tilt: nods(t, [2.2, tSizes + 3.5], 4),
          hf: t > tRuler ? [rulerX, WT - 22] : [1175, WT - 22],
          hr: [1110, WT - 16],
          ruler: true,
          mouth: murmur(t, win(t, tSizes, tSizes + 4, 0.3), 5),
          z: "front",
        },
        t,
        8,
        0.6,
      ),
      live(
        {
          id: "J",
          x: 1410,
          flip: true,
          ...ex<Expr>(t, [
            [0, "smile"],
            [tRuler, "thinking"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 1410, [1010, 330])],
            [1.4, L("J", 1410, [1285, WT - 24])],
          ]),
          lean: 10,
          tilt: nods(t, [tSizes + 1.5, tSizes + 4.2], 4),
          hf: strokeHand(t, [1285, WT - 26], 110, 0.6),
          brush: true,
          brushPaint: "#f6f2e8",
        },
        t,
        1,
        0.5,
      ),
    ],
    props: (
      <>
        <SignboardV2
          x={1265}
          y={WT - 26}
          s={0.56}
          ropes={false}
          paintProgress={0.12}
          showChalkGuides
        />
        <PaintPotsAndTools x={1555} y={WT - 4} />
      </>
    ),
  };
};

void sway;
void murmur;
