// SH01–SH14 — every beat anchored to narration cues via c.T(line,k) / c.E(line,k)
import { PAL } from "../art/palette";
import type { Expr } from "../art/Person";
import {
  SignboardV1,
  JalalShopBoard,
  LayoutPaperSheet,
  PaintPotsAndTools,
  TeaGlass,
  DigitalFlexBanner,
} from "../art/Props";
import { clamp, lerp, sway, V2 } from "../lib/anim";
import {
  arm,
  restHand,
  ex,
  lookAt,
  lookSwitch,
  live,
  nod,
  nods,
  pick,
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
  pz,
  FACADE_Y,
  ladderPose,
  sg,
  mountX,
  SHOP,
} from "./kit";
import {
  BazaarLife,
  DoorwayLife,
  Passer,
  MiniBoard,
  popIn,
  JuteBag,
  KettleSteam,
  shopLadder,
  DOOR_Y1,
  DOOR_Y2,
} from "./common";

const L = lookAt;
const WT = WORKTABLE_Y;

/* SH01 — Dawn bazaar establishing; tea-stall vendor at work; Jalal finishing & admiring Board V1 */
export const sh01 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tStalls = c.T(13, 2);
  const tChula = c.T(13, 3);
  const tLook = c.T(15, 0);
  // vendor: wipes bench, then sets the kettle on the chulha when narration mentions it
  const vRest: V2 = [300, 600];
  const vHand = arm(t, vRest, [
    [0, wipeHand(t, [292, 602], 54, 1.5)],
    [tChula - 0.3, wipeHand(t, [292, 602], 54, 1.5)],
    [tChula + 0.5, [196, 548]],
    [tChula + 2.6, [196, 548]],
    [tChula + 3.3, wipeHand(t, [292, 602], 40, 1.7)],
  ]);
  const vLook = lookSwitch(t, [
    [0, { look: 0.3, lookY: 0.55 }],
    [tChula - 0.2, { look: -0.4, lookY: 0.25 }],
    [tChula + 3.0, { look: 0.3, lookY: 0.5 }],
    [tLook + 1, { look: 0.6, lookY: 0.05 }],
  ]);
  // Jalal: on the bamboo ladder at the shop facade painting the board's lower-left border →
  // climbs down (while the camera is still on the street) → off-screen he crosses to the road →
  // on L15 (“দোকানের সামনে দাঁড়ায়া … তাকাইয়া ছিলাম”) he stands on the road admiring it.
  const tDown = Math.min(11.4, tChula - 1.5);
  const lp = ladderPose(t, [
    [0, 3],
    [tDown, 3],
    [tDown + 1.3, 0],
  ]);
  const onLadder = t < tChula + 0.2;
  const jw = walkKeys(t, [
    [0, 900],
    [99, 900],
  ]);
  const painting = t < tDown - 0.2;
  const jx = onLadder ? lp.x : jw.x;
  const sF = pz(FACADE_Y);
  const hfLadder = arm(t, restHand("J", lp.x, false, false, lp.y, sF), [
    [0, strokeHand(t, [968 + SHOP.dx, 296], 44, 0.5)],
    [tDown - 0.4, strokeHand(t, [968 + SHOP.dx, 296], 44, 0.5)],
    [tDown, null],
  ]);
  const hrLadder: V2 | null =
    t < tDown + 0.2 ? [lp.x - 18, lp.y - 205 * sF] : null; // steadies himself on the rail
  const hfRoad = arm(t, restHand("J", 900, false), [
    [0, null],
    [tLook + 2.6, null],
    [tLook + 3.2, [985, 575]],
    [99, [985, 575]],
  ]);
  const jLook = onLadder
    ? lookSwitch(t, [
        [0, L("J", lp.x, [968 + SHOP.dx, 296], lp.y, sF)],
        [tDown - 0.3, { look: 0.15, lookY: 0.75 }],
      ])
    : lookSwitch(t, [
        [0, L("J", 900, sg())],
        [tLook - 0.3, L("J", 900, [1050 + SHOP.dx, 260])],
        [tLook + 2.2, L("J", 900, [1160 + SHOP.dx, 240])],
      ]);
  return {
    bg: "bazaar",
    pal: PAL.dawn,
    bgProps: { openShutter: false },
    cam: cutCam(c, [
      [0, [960, 520, 1.04], [900, 512, 1.1]],
      [tStalls, [680, 500, 1.28], [620, 498, 1.32]],
      [tChula, [300, 470, 2.6], [292, 466, 2.7]],
      [tLook, [990, 470, 1.25], [1020, 430, 1.5]],
    ]),
    bgFront: (
      <>
        <SignboardV1 x={mountX()} y={SIGN_MOUNT_POS[1]} s={0.92} />
        {shopLadder()}
        <KettleSteam
          t={g}
          x={190}
          y={520}
          on={ramp(t, tChula + 0.6, tChula + 2.2)}
        />
      </>
    ),
    mid: <BazaarLife g={g} density={1} />,
    actors: [
      live(
        {
          id: "V",
          x: 240,
          y: 662,
          scale: pz(662),
          expr: "neutral",
          lean: 18 + sway(t, 2, 1.5),
          ...vLook,
          hf: vHand,
          seed: 4,
        },
        t,
        4,
        0.6,
      ),
      live(
        {
          id: "J",
          x: jx,
          ...(onLadder
            ? {
                y: lp.y,
                scale: sF,
                walk: lp.walk,
                walkBlend: lp.walkBlend,
                noShadow: lp.noShadow,
                z: "back" as const,
              }
            : { walk: jw.walk, walkBlend: jw.walkBlend, z: "front" as const }),
          flip: false,
          ...ex<Expr>(t, [
            [0, "thinking"],
            [tDown, "soft"],
            [tLook + 0.6, "smile"],
          ]),
          ...jLook,
          tilt:
            (painting ? 4 : -5) +
            nods(t, [tLook + 1.4, tLook + 3.6], 4) +
            (t > tLook ? -2 : 0),
          lean: onLadder ? (painting ? 6 : 0) : sigh(t, tLook + 0.8, -3, 2.2),
          hf: onLadder ? hfLadder : hfRoad,
          hr: onLadder ? hrLadder : null,
          brush: true,
          brushPaint: "#ffe054",
        },
        t,
        1,
        painting ? 0.3 : 1,
      ),
    ],
  };
};

/* SH02 — Macro inserts on Board V1 (green, yellow letters, leaf border) → the final hand-painted stroke → proud Jalal */
export const sh02 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tLeaf = c.T(17, 2);
  const tHand = c.T(17, 3);
  const tProud = c.T(17, 4);
  const hf = arm(t, restHand("J", 900, false), [
    [0, null],
    [tHand - 0.9, null],
    [tHand - 0.2, [990, 560]],
    [tHand + 1.9, [1000, 548]],
    [tProud - 0.1, [1060, 470]],
    [tProud + 0.6, [952, 470]],
    [tProud + 2.2, [952, 470]],
    [tProud + 2.9, null],
  ]);
  const prog = 1; // the board was finished in SH01; SH02 is an admiring montage
  return {
    bg: "bazaar",
    pal: PAL.dawn,
    bgProps: { openShutter: false },
    cam: cutCam(c, [
      [0, [1440, 292, 2.4], [1452, 290, 2.55]],
      [tLeaf, [1535, 228, 3.1], [1595, 228, 3.1]],
      [tHand, [935, 455, 2.2], [940, 452, 2.3]],
      [tProud, [1120, 372, 1.6], [1110, 378, 1.55]],
    ]),
    bgFront: (
      <>
        <SignboardV1
          x={mountX()}
          y={SIGN_MOUNT_POS[1]}
          s={0.92}
          paintProgress={prog}
        />
        {shopLadder()}
      </>
    ),
    mid: <BazaarLife g={g} density={1} />,
    actors: [
      live(
        {
          id: "J",
          x: 900,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tProud, "smile"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 900, sg())],
            [tHand - 0.4, L("J", 900, [1000, 545])],
            [tProud + 0.4, L("J", 900, [1300, 250])],
          ]),
          tilt:
            -5 + nod(t, tProud + 0.9, 5) - ramp(t, tProud, tProud + 0.8) * 3,
          lean: -ramp(t, tProud, tProud + 0.8) * 3,
          hf,
          brush: true,
          brushPaint: "#ffe054",
          z: "front",
        },
        t,
        2,
      ),
    ],
  };
};

/* SH03 — A passerby walks in, stops at “থামল”, looks at the board and asks; Jalal answers proudly */
export const sh03 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tStop = c.E(19, 0); // ≈4.1 s
  const tLookUp = c.T(21, 0);
  const tAsk = c.T(21, 1);
  const tProud = c.T(23, 0);
  const tJ1 = c.T(25, 0);
  const tJ2 = c.T(25, 1);
  const pw = walkKeys(t, [
    [0, 120],
    [tStop, 720],
    [99, 720],
  ]);
  const stopped = !pw.moving && t >= tStop;
  // passerby gaze: road ahead → shop/board → Jalal while asking → board again
  const pLook = lookSwitch(t, [
    [0, { look: 0.5, lookY: 0.02 }],
    [tStop - 1.2, L("P", 700, [1000, 420])],
    [tLookUp, L("P", 720, sg())],
    [tAsk - 0.3, L("P", 720, [1000, 300])],
    [tJ2, L("P", 720, sg())],
  ]);
  // Jalal: still admiring → hears the stranger → turns to face him
  const jTurn = tStop - 0.6;
  const jFlip = t >= jTurn;
  const jLook = lookSwitch(t, [
    [0, L("J", 1000, sg())],
    [jTurn, L("J", 1000, [720, 330])],
    [tJ2 - 0.15, L("J", 1000, sg())],
    [tJ2 + 0.9, L("J", 1000, [720, 330])],
  ]);
  const jRestR: V2 = [1073, 700];
  return {
    bg: "bazaar",
    pal: PAL.dawn,
    bgProps: { openShutter: false },
    cam: cutCam(c, [
      [0, [640, 485, 1.3], [820, 470, 1.38]],
      [tLookUp, [1100, 360, 1.55], [1110, 350, 1.62]],
      [tAsk - 0.25, [760, 430, 2.0], [770, 428, 2.08]],
      [tProud - 0.2, [880, 425, 1.72], [900, 418, 1.84]],
    ]),
    bgFront: (
      <>
        <SignboardV1 x={mountX()} y={SIGN_MOUNT_POS[1]} s={0.92} />
        {shopLadder()}
      </>
    ),
    mid: <BazaarLife g={g} density={1} />,
    actors: [
      live(
        {
          id: "P",
          x: pw.x,
          walk: pw.walk,
          walkBlend: pw.walkBlend,
          flip: false,
          ...ex<Expr>(t, [
            [0, "neutral"],
            [tLookUp + 0.4, "thinking"],
          ]),
          ...pLook,
          lean: stopped ? take(t, tStop, 3, 0.7) * 0.6 : 0,
          tilt: stopped ? -6 + Math.sin(t * 0.7) * 1.5 : 0,
          hr:
            stopped && t > tLookUp + 0.5 && t < tAsk - 0.2 ? [690, 640] : null,
        },
        t,
        3,
        stopped ? 1 : 0.2,
      ),
      live(
        {
          id: "J",
          x: 1000,
          flip: jFlip,
          ...ex<Expr>(t, [
            [0, "smile"],
            [jTurn, "neutral"],
            [tAsk + 0.5, "smile"],
          ]),
          ...jLook,
          lean: take(t, jTurn, -2, 0.6) - ramp(t, tProud, tProud + 0.6) * 3,
          tilt: -ramp(t, tProud, tProud + 0.6) * 3,
          hr:
            t >= tJ1
              ? pointTo(t, tJ1 + 0.1, jRestR, [1165, 402], tJ2 - tJ1 + 0.4, 0.5)
              : null,
          brush: true,
          z: "front",
        },
        t,
        1,
      ),
    ],
  };
};

/* SH04 — Passerby reads again, “পাতা তো বুঝলাম। কিন্তু ঘরটা কই?” → turns and walks away at T(29); Jalal deflates */
export const sh04 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tSilent = c.T(27, 1);
  const tP1 = c.T(27, 2);
  const tP2 = c.T(27, 3);
  const tLeave = c.T(29, 0) - 0.15;
  const pw = walkKeys(t, [
    [0, 720],
    [tLeave, 720],
    [tLeave + 2.6, 160],
    [tLeave + 6, -320],
  ]);
  const gone = pw.x < -250;
  const pLook = lookSwitch(t, [
    [0, L("P", 720, sg())],
    [tP1 - 0.25, L("P", 720, [1000, 300])],
    [tP2 + 0.6, L("P", 720, sg())],
    [tLeave, { look: -0.5, lookY: 0.05 }],
  ]);
  const jLook = lookSwitch(t, [
    [0, L("J", 1000, [720, 330])],
    [tP2 + 1.0, L("J", 1000, sg())],
    [tLeave + 0.4, L("J", 1000, [500, 380])],
    [tLeave + 2.2, L("J", 1000, [1080, 300])],
  ]);
  return {
    bg: "bazaar",
    pal: PAL.dawn,
    bgProps: { openShutter: false },
    cam: cutCam(c, [
      [0, [1080, 330, 1.6], [1095, 325, 1.68]],
      [tSilent, [780, 425, 2.15], [790, 425, 2.22]],
      [tP2, [1000, 405, 2.35], [1000, 410, 2.45]],
      [tLeave, [900, 430, 1.88], [950, 432, 1.98]],
    ]),
    mid: <BazaarLife g={g} density={1} />,
    actors: [
      ...(gone
        ? []
        : [
            live(
              {
                id: "P" as const,
                x: pw.x,
                walk: pw.walk,
                walkBlend: pw.walkBlend,
                flip: pw.flip ?? false,
                ...ex<Expr>(t, [
                  [0, "thinking"],
                  [tP1, "bitter"],
                  [tLeave, "neutral"],
                ]),
                ...pLook,
                tilt: pw.moving ? 0 : 5 + shake(t, tP2 + 0.2, 0.15) * 10,
                hr:
                  !pw.moving && t > 0.6 && t < tP1 - 0.3
                    ? ([700, 650] as V2)
                    : null,
              },
              t,
              3,
              pw.moving ? 0.2 : 1,
            ),
          ]),
      live(
        {
          id: "J",
          x: 1000,
          flip: true,
          ...ex<Expr>(t, [
            [0, "smile"],
            [tP2 + 0.5, "surprised"],
            [tLeave + 0.6, "sad"],
          ]),
          ...jLook,
          lean: take(t, tP2 + 0.7, -4, 0.9) + sigh(t, tLeave + 1.6, 4, 2.0),
          tilt: 2 * ramp(t, tLeave + 1, tLeave + 2.5),
          brush: true,
          z: "front",
        },
        t,
        1,
      ),
    ],
    bgFront: (
      <>
        <SignboardV1
          x={mountX()}
          y={SIGN_MOUNT_POS[1]}
          s={0.92}
          distanceBlur={t < tSilent ? 0.55 : 0.15}
        />
        {shopLadder()}
      </>
    ),
  };
};

/* SH05 — Jalal alone with the board: silence, sleepless nights, the opening tomorrow, his hand, his identity */
export const sh05 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tStare = c.T(33, 0);
  const tNights = c.T(35, 0);
  const tRead = c.T(35, 1);
  const tBig = c.T(37, 0);
  const tOpen = c.T(37, 1);
  const tHand = c.T(39, 0);
  const tId = c.T(39, 1);
  const tFear = c.T(41, 0);
  const tLeft = c.T(41, 1);
  const X = 990;
  const hf = arm(t, restHand("J", X, false), [
    [0, null],
    [tHand - 0.4, null],
    [tHand + 0.5, [1060, 545]],
    [tFear - 0.2, [1062, 548]],
    [tFear + 0.6, [1030, 610]],
    [tLeft + 1.4, [1028, 612]],
    [tLeft + 2.4, null],
  ]);
  const hr = arm(t, restHand("J", X, false, true), [
    [0, null],
    [tNights + 0.2, null],
    [tNights + 0.9, [968, 392]],
    [tNights + 2.6, [972, 396]],
    [tNights + 3.3, null],
  ]);
  const look = lookSwitch(t, [
    [0, L("J", X, [500, 450])],
    [tStare - 0.2, L("J", X, sg())],
    [tNights + 0.5, { look: 0.15, lookY: 0.45 }],
    [tRead, L("J", X, sg())],
    [tBig, { look: -0.6, lookY: 0.05 }],
    [tHand - 0.2, L("J", X, [1060, 545])],
    [tId + 1.4, L("J", X, sg())],
    [tFear + 0.3, L("J", X, [1030, 610])],
    [tLeft, { look: 0.1, lookY: 0.55 }],
  ]);
  return {
    bg: "bazaar",
    pal: PAL.dawn,
    bgProps: { openShutter: false },
    cam: cutCam(c, [
      [0, [995, 445, 2.35], [990, 432, 2.5]],
      [tNights, [1045, 360, 1.9], [1060, 340, 2.02]],
      [tBig, [960, 500, 1.18], [980, 495, 1.24]],
      [tHand, [1030, 500, 2.75], [1035, 505, 2.9]],
      [tFear, [990, 425, 2.55], [990, 432, 2.8]],
    ]),
    bgFront: (
      <>
        <SignboardV1 x={mountX()} y={SIGN_MOUNT_POS[1]} s={0.92} />
        {shopLadder()}
      </>
    ),
    mid: <BazaarLife g={g} density={2} />,
    actors: [
      live(
        {
          id: "J",
          x: X,
          ...ex<Expr>(t, [
            [0, "neutral"],
            [tStare, "sad"],
            [tBig, "worried"],
            [tHand, "soft"],
            [tFear, "sad"],
          ]),
          ...look,
          look: look.look + shake(t, tRead + 1.2, 0.2, 1.6, 2),
          lean:
            lerp(2, 6, ramp(t, 0, tBig)) +
            sigh(t, tLeft + 0.2, 5, 2.4) -
            3 * win(t, tBig, tOpen + 2.5, 0.6),
          tilt: -3 + 4 * ramp(t, tLeft, tLeft + 1.4),
          hf,
          hr,
          brush: true,
          brushPaint: "#ffe054",
          z: "front",
        },
        t,
        1,
      ),
    ],
  };
};

/* SH06 — Jalal's workshop introduction: roof, bench, paint pots, old brushes, father's craft */
export const sh06 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tShop = c.T(47, 0);
  const tRoof = c.T(47, 1);
  const tBench = c.T(47, 2);
  const tPots = c.T(47, 3);
  const tBrush = c.T(47, 4);
  const tFather = c.T(49, 0);
  const tSelf = c.T(49, 1);
  const jw = walkKeys(t, [
    [0, 1360],
    [tPots + 0.6, 1360],
    [tBrush + 1.6, 965],
    [tSelf + 0.3, 965],
    [tSelf + 2.8, 1300],
    [99, 1300],
  ]);
  const atTable = !jw.moving && jw.x > 1200;
  const atRack = !jw.moving && jw.x < 1050;
  const hf = atTable ? wipeHand(t, [1268, WT - 12], 52, 1.9) : null;
  const hr = atRack
    ? arm(t, restHand("J", 965, true, true), [
        [tBrush + 1.6, null],
        [tBrush + 2.3, [842, 300]],
        [tFather + 0.6, [818, 302]],
        [tSelf - 0.4, [858, 300]],
        [tSelf + 0.1, null],
      ])
    : atTable
      ? ([1445, WT - 10] as V2)
      : null;
  const look = atRack
    ? lookSwitch(t, [
        [tBrush + 1.4, L("J", 965, [835, 260])],
        [tSelf - 0.6, { look: 0.5, lookY: 0.1 }],
      ])
    : atTable
      ? t < tShop
        ? L("J", 1360, [1268, WT - 10])
        : lookSwitch(t, [
            [tShop, L("J", 1360, [1268, WT - 10])],
            [tRoof, L("J", 1360, [960, 160])],
            [tBench - 0.1, L("J", 1360, [1268, WT - 10])],
          ])
      : { look: jw.flip ? -0.5 : 0.5, lookY: 0.05 };
  return {
    bg: "workshop",
    pal: PAL.morning,
    worktable: true,
    cam: cutCam(c, [
      [0, [1300, 470, 1.85], [1320, 462, 1.95]],
      [tShop, [960, 520, 1.02], [980, 515, 1.06]],
      [tRoof, [960, 230, 1.55], [1000, 225, 1.6]],
      [tBench, [560, 640, 1.9], [600, 636, 1.95]],
      [tPots, [1310, 505, 2.05], [1330, 500, 2.15]],
      [tBrush, [860, 290, 1.9], [880, 300, 1.75]],
      [tFather, [880, 430, 2.0], [890, 425, 2.1]],
      [tSelf, [1100, 480, 1.3], [1160, 475, 1.42]],
    ]),
    bgFront: <DoorwayLife g={g} sid="sh06" />,
    actors: [
      live(
        {
          id: "J",
          x: jw.x,
          walk: jw.walk,
          walkBlend: jw.walkBlend,
          flip: jw.flip ?? true,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tFather, "smile"],
            [tSelf + 3, "soft"],
          ]),
          ...look,
          lean: atTable ? 8 : 0,
          tilt:
            (atTable ? 4 : 0) +
            nod(t, tFather + 1.4, 4) +
            nods(t, [0.9, 2.8], 3),
          hf,
          hr,
          brush: true,
          brushPaint: "#265c3a",
        },
        t,
        1,
        atTable ? 0.6 : 1,
      ),
    ],
    props: (
      <>
        <PaintPotsAndTools x={1280} y={WT - 4} openPot />
        <JalalShopBoard x={275} y={108} s={0.72} />
      </>
    ),
  };
};

/* SH07 — Memory montage: boards for every shop, customers before opening, tea, gifts */
export const sh07 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tTea1 = c.T(53, 0);
  const tMudi = c.T(53, 0) + 1.2;
  const tNew = c.T(53, 1);
  const tMorning = c.T(53, 2);
  const tX1 = c.T(53, 4);
  const tX3say = c.T(53, 6);
  const tX3 = c.T(53, 7);
  const tSmile = c.T(53, 8);
  const tTea = c.T(53, 9);
  const tGift = c.T(53, 10);
  // Jalal paints throughout; pauses to listen / accept
  const listening = win(t, tX1 - 0.3, tX3 + 2.2, 0.4) > 0.5 || t > tTea - 0.2;
  const p = jalalPaint(t, { expr: "smile" }, listening);
  const jLook = listening
    ? lookSwitch(t, [
        [tX1 - 0.3, L("J", 1380, [900, 330])],
        [tX3say, L("J", 1380, [700, 340])],
        [tTea - 0.2, L("J", 1380, [1060, 560])],
        [tTea + 1.6, L("J", 1380, [900, 330])],
        [tGift, L("J", 1380, [740, 560])],
      ])
    : { look: p.look ?? 0, lookY: p.lookY ?? 0 };
  // customers walk in from the doorway
  const x1 = walkKeys(t, [
    [0, -200],
    [tMorning, -200],
    [tMorning + 2.8, 900],
    [99, 900],
  ]);
  const x3 = walkKeys(t, [
    [0, -220],
    [tX3say - 2.6, -220],
    [tX3say + 0.2, 680],
    [99, 680],
  ]);
  const x1Tea = arm(t, restHand("X1", 900, false), [
    [0, null],
    [tTea - 0.2, null],
    [tTea + 0.6, [1150, WT - 22]],
    [tTea + 1.3, [1150, WT - 22]],
    [tTea + 1.9, null],
  ]);
  const teaOnTable = t > tTea + 1.3;
  const teaInHand = t > tTea - 1.4 && !teaOnTable;
  const x3Gift = arm(t, restHand("X3", 680, false), [
    [0, null],
    [tGift, null],
    [tGift + 0.8, [840, 600]],
    [99, [842, 602]],
  ]);
  const boards: [number, number, string, string, string][] = [
    [tTea1, 600, "চায়ের দোকান", "#7a2e26", "#ffe2a8"],
    [tMudi, 820, "মুদি দোকান", "#24508a", "#ffffff"],
    [tNew, 1040, "নতুন ব্যবসা", "#2f6b3a", "#ffe054"],
  ];
  return {
    bg: "workshop",
    pal: PAL.memory,
    worktable: true,
    cam: cutCam(c, [
      [0, [1280, 470, 1.6], [1320, 466, 1.75]],
      [tTea1, [820, 420, 1.6], [860, 418, 1.65]],
      [tMorning, [760, 500, 1.15], [820, 500, 1.2]],
      [tX1, [900, 430, 2.0], [910, 428, 2.08]],
      [tX3, [720, 440, 2.0], [730, 436, 2.06]],
      [tSmile, [1400, 485, 2.4], [1405, 480, 2.5]],
      [tTea, [1080, 470, 1.55], [1060, 470, 1.5]],
    ]),
    bgFront: (
      <>
        {boards.map(([at, x, txt, bg, fg]) => {
          const k = popIn(t, at);
          return k > 0 ? (
            <MiniBoard
              key={txt}
              x={x}
              y={430}
              text={txt}
              bg={bg}
              fg={fg}
              s={0.82 * k}
              rot={x === 820 ? 2 : -1.5}
            />
          ) : null;
        })}
        <DoorwayLife g={g} sid="sh07" />
      </>
    ),
    actors: [
      live(
        {
          ...p,
          ...jLook,
          tilt:
            (p.tilt ?? 0) +
            nods(t, [tX1 + 2.6, tX3 + 1.8, tTea + 1.2, tGift + 1.0], 5),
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
          ...(x1.moving ? { look: 0.5, lookY: 0 } : L("X1", 900, [1380, 330])),
          hf: x1Tea,
        },
        t,
        11,
        x1.moving ? 0.2 : 1,
      ),
      live(
        {
          id: "X3",
          x: x3.x,
          walk: x3.walk,
          walkBlend: x3.walkBlend,
          flip: false,
          expr: "smile",
          ...(x3.moving ? { look: 0.5, lookY: 0 } : L("X3", 680, [1380, 330])),
          hf: x3Gift,
          z: "front",
        },
        t,
        13,
        x3.moving ? 0.2 : 1,
      ),
    ],
    props: (
      <>
        <PaintPotsAndTools x={1510} y={WT - 4} />
        <JalalShopBoard x={1295} y={WT - 32} s={0.62} />
        {teaInHand && x1Tea && (
          <TeaGlass x={x1Tea[0] + 6} y={x1Tea[1] + 10} steam={1} />
        )}
        {teaInHand && !x1Tea && (
          <TeaGlass x={x1.x + 66} y={930 - 228} steam={1} />
        )}
        {teaOnTable && <TeaGlass x={1156} y={WT - 6} steam={1} />}
      </>
    ),
    front:
      t > tGift - 1.5 ? (
        <JuteBag at={x3Gift ?? [742, 700]} s={0.9} />
      ) : undefined,
  };
};

/* SH08 — Present day: phones & printed flex outside; nobody stops; Jalal still wipes his paints */
export const sh08 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tPhone = c.T(57, 0);
  const tPrint = c.T(57, 1);
  const tFast = c.T(57, 2);
  const tPass = c.T(59, 0);
  const tNoStop = c.T(59, 1);
  const tPaints = c.T(61, 0);
  const tWipe = c.T(61, 1);
  const tHope = c.T(61, 2);
  const X = 1320;
  const stopAt = tNoStop - 0.2;
  const look = lookSwitch(t, [
    [0, L("J", X, [1300, WT])],
    [tPhone + 0.4, L("J", X, [300, 560])],
    [tFast + 1.6, L("J", X, [1300, WT])],
    [tPass + 0.2, L("J", X, [280, 560])],
    [stopAt + 1.4, L("J", X, [1300, WT])],
    [tPaints + 0.3, L("J", X, [1470, WT - 20])],
    [tHope, L("J", X, [280, 520])],
  ]);
  const wiping = t > tWipe - 0.3;
  const hf = arm(t, restHand("J", X, true), [
    [0, [1250, WT - 6]],
    [tPaints, [1250, WT - 6]],
    [tPaints + 0.8, [1460, WT - 24]],
    [tWipe - 0.3, [1460, WT - 24]],
    [tWipe, wipeHand(t, [1478, WT - 30], 40, 1.3)],
    [tHope + 0.2, wipeHand(t, [1478, WT - 30], 40, 1.3)],
    [tHope + 1.0, [1440, WT - 14]],
    [99, [1440, WT - 14]],
  ]);
  return {
    bg: "workshop",
    pal: PAL.day,
    worktable: true,
    cam: cutCam(c, [
      [0, [1300, 470, 1.9], [1310, 474, 2.0]],
      [tPhone, [700, 500, 1.2], [680, 500, 1.24]],
      [tPass, [960, 505, 1.05], [940, 505, 1.08]],
      [tPaints, [1400, 520, 1.9], [1415, 524, 2.0]],
      [tHope, [1330, 445, 2.2], [1320, 450, 2.35]],
    ]),
    bgFront: (
      <DoorwayLife
        g={g}
        sid="sh08"
        generic={t > tPass - 1}
        extra={
          <>
            <Passer
              t={t}
              g={g}
              id="V"
              keys={[
                [0, -120],
                [tPhone - 0.6, -120],
                [tPrint + 2.2, 520],
              ]}
              y={DOOR_Y2}
              scale={pz(DOOR_Y2, "workshop")}
              seed={51}
              extra={{ phone: true, hf: [0, 0] as V2, lookY: 0.4 }}
              look={0.25}
            />
            <Passer
              t={t}
              g={g}
              id="X1"
              keys={[
                [0, 580],
                [tPrint - 0.6, 580],
                [tFast + 3.2, -140],
              ]}
              y={DOOR_Y1}
              scale={pz(DOOR_Y1, "workshop")}
              seed={52}
              carry={(x, flip) => (
                <DigitalFlexBanner
                  x={x + (flip ? -26 : 26) * (pz(DOOR_Y1, "workshop") / 0.5)}
                  y={DOOR_Y1 - 168 * (pz(DOOR_Y1, "workshop") / 0.5)}
                  s={0.36 * (pz(DOOR_Y1, "workshop") / 0.5)}
                />
              )}
            />
            <Passer
              t={t}
              g={g}
              id="X2"
              keys={[
                [0, -140],
                [stopAt - 1.8, 120],
                [stopAt, 270],
                [stopAt + 1.1, 270],
                [stopAt + 3.2, 560],
              ]}
              y={DOOR_Y1}
              scale={pz(DOOR_Y1, "workshop")}
              seed={53}
            />
          </>
        }
      />
    ),
    actors: [
      live(
        {
          id: "J",
          x: X,
          flip: true,
          ...ex<Expr>(t, [
            [0, "sad"],
            [stopAt + 0.2, "soft"],
            [stopAt + 1.3, "sad"],
            [tHope + 0.6, "soft"],
          ]),
          ...look,
          look: look.look + shake(t, tFast + 0.4, 0.12, 1.2, 2),
          lean:
            7 +
            take(t, stopAt + 0.2, -3, 0.6) +
            sigh(t, stopAt + 1.3, 4, 2.0) -
            3 * ramp(t, tHope, tHope + 1),
          tilt: wiping ? 7 : 3,
          hf,
          hr: wiping ? [1500, WT - 18] : [1430, WT - 8],
        },
        t,
        1,
      ),
    ],
    props: <PaintPotsAndTools x={1480} y={WT - 4} />,
  };
};

/* SH09 — Tania walks in; narration introduces her bookshop plan while she explains (implied dialogue) */
export const sh09 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tIntro = c.T(65, 0);
  const tSchool = c.T(65, 1);
  const tKids = c.T(65, 2);
  const tBuy = c.T(65, 3);
  const tRead = c.T(65, 4);
  const tw = walkKeys(t, [
    [0, 260],
    [0.4, 260],
    [3.8, 880],
    [99, 880],
  ]);
  const talking = win(t, tSchool - 0.2, c.d - 0.2, 0.3);
  const tHand = arm(t, restHand("T", tw.x, false), [
    [0, null],
    [tIntro + 0.7, null],
    [tIntro + 1.1, [918, 488]], // polite greeting: hand to the chest, notebook clear of the face
    [tIntro + 1.8, [918, 488]],
    [tIntro + 2.3, null],
    [tSchool + 0.2, [700, 470]], // points out toward the road
    [tSchool + 1.6, [700, 470]],
    [tKids, [980, 700]], // children's height
    [tKids + 1.8, [985, 700]],
    [tBuy, [1000, 560]],
    [tRead - 0.1, [1000, 560]],
    [tRead + 0.3, [975, 590]],
    [99, [975, 590]],
  ]);
  return {
    bg: "workshop",
    pal: PAL.morning,
    worktable: true,
    cam: cutCam(c, [
      [0, [900, 500, 1.15], [960, 495, 1.2]],
      [tIntro, [900, 440, 2.0], [905, 436, 2.08]],
      [tKids, [1110, 470, 1.5], [1130, 466, 1.58]],
    ]),
    bgFront: <DoorwayLife g={g} sid="sh09" />,
    actors: [
      live(
        {
          id: "T",
          x: tw.x,
          walk: tw.walk,
          walkBlend: tw.walkBlend,
          flip: false,
          ...ex<Expr>(t, [
            [0, "smile"],
            [tSchool, "soft"],
            [tRead, "smile"],
          ]),
          ...(tw.moving
            ? { look: 0.6, lookY: 0.05 }
            : lookSwitch(t, [
                [3.8, L("T", 880, [1380, 330])],
                [tKids + 0.2, L("T", 880, [985, 700])],
                [tKids + 1.6, L("T", 880, [1380, 330])],
              ])),
          mouth: murmur(t, talking, 3),
          tilt: nod(t, tIntro + 1.2, 6),
          hf: tHand,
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
          x: 1360,
          flip: true,
          ...ex<Expr>(t, [
            [0, "neutral"],
            [1.6, "smile"],
            [tSchool, "soft"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 1360, [1290, WT])],
            [1.2, L("J", 1360, [tw.x, 330])],
          ]),
          lean: lerp(7, 1, ramp(t, 1.2, 3)),
          tilt: nods(
            t,
            [tIntro + 1.4, tSchool + 2.0, tKids + 1.5, tRead + 0.8],
            5,
          ),
          hf: t < 1.4 ? wipeHand(t, [1290, WT - 10], 40, 1.3) : [1290, WT - 10],
          brush: true,
        },
        t,
        1,
      ),
    ],
    props: <PaintPotsAndTools x={1490} y={WT - 4} />,
  };
};

/* SH10 — Tania asks for the signboard; Jalal accepts with gusto; she names it ‘পাতাঘর’ and points at the far side of the road */
export const sh10 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tT1 = c.T(67, 1);
  const tJ1 = c.T(68, 1);
  const tJ2 = c.T(68, 2);
  const tName = c.T(70, 1);
  const tHow = c.T(70, 2);
  const tFar = c.T(70, 3);
  const tHand = arm(t, restHand("T", 920, false), [
    [0, null],
    [tName - 0.4, null],
    [tName + 0.3, [1030, 520]], // shows the notebook page
    [tHow - 0.3, [1030, 522]],
    [tHow + 0.1, null],
    [tFar + 0.4, null],
    [tFar + 0.9, [640, 430]], // across the road
    [tFar + 2.4, [640, 432]],
    [tFar + 3.0, null],
  ]);
  const jHand = arm(t, restHand("J", 1360, true), [
    [0, [1290, WT - 10]],
    [tJ1 - 0.5, [1290, WT - 10]],
    [tJ1 - 0.1, [1338, 470]], // hand to chest: “পারব না মানে?”
    [tJ2 - 0.2, [1338, 470]],
    [tJ2 + 0.2, null],
    [tName - 0.2, null],
    [tName + 0.4, [1290, WT - 10]],
    [99, [1290, WT - 10]],
  ]);
  return {
    bg: "workshop",
    pal: PAL.morning,
    worktable: true,
    cam: cutCam(c, [
      [0, [1130, 470, 1.45], [1140, 466, 1.52]],
      [tT1 - 0.2, [1135, 452, 1.85], [1140, 448, 1.92]],
      [tJ1 - 0.5, [1350, 430, 2.1], [1345, 428, 2.2]],
      [tName - 0.3, [1010, 470, 2.4], [1020, 470, 2.5]],
      [tFar - 0.3, [1060, 460, 1.4], [1080, 456, 1.48]],
    ]),
    bgFront: <DoorwayLife g={g} sid="sh10" />,
    actors: [
      live(
        {
          id: "T",
          x: 920,
          flip: false,
          expr: "soft",
          ...lookSwitch(t, [
            [0, L("T", 920, [1360, 330])],
            [tName, L("T", 920, [1030, 500])],
            [tName + 1.2, L("T", 920, [1360, 330])],
            [tFar + 0.5, L("T", 920, [600, 420])],
            [tFar + 2.0, L("T", 920, [1360, 330])],
          ]),
          tilt: nods(t, [tJ2 + 1.0], 4),
          hf: tHand,
          notebook: true,
          z: "front",
        },
        t,
        6,
      ),
      live(
        {
          id: "J",
          x: 1360,
          flip: true,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tJ1 - 0.6, "smile"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 1360, [920, 330])],
            [tName + 0.1, L("J", 1360, [1030, 510])],
            [tName + 1.5, L("J", 1360, [920, 330])],
            [tFar + 0.6, L("J", 1360, [600, 420])],
            [tFar + 2.1, L("J", 1360, [920, 330])],
          ]),
          lean: -2 * win(t, tJ1 - 0.3, tJ2 + 0.6) + 2,
          tilt: nods(t, [tT1 + 2.0, tHow + 0.8, tFar + 2.4], 5),
          hf: jHand,
          brush: true,
        },
        t,
        1,
      ),
    ],
    props: <PaintPotsAndTools x={1490} y={WT - 4} />,
  };
};

/* SH11 — Jalal promises (“চিন্তা কইরো না মা…”); Tania leaves; he looks at his own hand (narration foreshadow) */
export const sh11 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tJ = c.T(71, 0);
  const tJ2 = c.T(71, 1);
  const tN = c.T(73, 0);
  const tHand = c.T(73, 1);
  const tw = walkKeys(t, [
    [0, 920],
    [tN + 0.2, 920],
    [tN + 3.6, 180],
    [99, -300],
  ]);
  const tGone = tw.x < -200;
  const jHand = arm(t, restHand("J", 1360, true), [
    [0, [1235, WT - 18]],
    [tJ - 0.2, [1235, WT - 18]],
    [tJ + 0.2, null],
    [tJ2 + 2.6, null],
    [tJ2 + 3.1, [1236, WT - 18]],
    [tHand - 0.3, [1236, WT - 18]],
    [tHand + 0.6, [1272, 520]],
    [99, [1270, 524]],
  ]);
  return {
    bg: "workshop",
    pal: PAL.morning,
    worktable: true,
    cam: cutCam(c, [
      [0, [1150, 450, 1.6], [1160, 446, 1.66]],
      [tJ, [1330, 430, 2.1], [1325, 425, 2.25]],
      [tN, [1000, 490, 1.25], [1060, 488, 1.32]],
      [tHand, [1310, 470, 2.6], [1300, 482, 2.95]],
    ]),
    bgFront: <DoorwayLife g={g} sid="sh11" />,
    actors: [
      ...(tGone
        ? []
        : [
            live(
              {
                id: "T" as const,
                x: tw.x,
                walk: tw.walk,
                walkBlend: tw.walkBlend,
                flip: tw.flip ?? false,
                expr: "smile" as Expr,
                ...(tw.moving
                  ? { look: -0.5, lookY: 0.05 }
                  : L("T", 920, [1360, 330])),
                tilt: nods(t, [tJ + 0.9, tJ2 + 2.4], 5),
                notebook: true,
                z: "front" as const,
              },
              t,
              6,
              tw.moving ? 0.2 : 1,
            ),
          ]),
      live(
        {
          id: "J",
          x: 1360,
          flip: true,
          ...ex<Expr>(t, [
            [0, "smile"],
            [tN + 2.0, "soft"],
            [tHand + 0.8, "thinking"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 1360, [920, 330])],
            [tN + 0.6, L("J", 1360, [500, 380])],
            [tHand - 0.2, L("J", 1360, [1272, 520])],
          ]),
          lean: -3 * win(t, tJ, tJ2 + 2.6) + 2,
          tilt: -3 * win(t, tJ, tJ2 + 2.6),
          hf: jHand,
          hr: [1420, WT - 14],
          brush: true,
        },
        t,
        1,
      ),
    ],
    props: (
      <>
        <SignboardV1
          x={1260}
          y={WT - 22}
          s={0.48}
          ropes={false}
          paintProgress={0}
        />
        <PaintPotsAndTools x={1520} y={WT - 4} />
      </>
    ),
  };
};

/* SH12 — Another day: Tania arrives with Nabil, who carries a printed layout */
export const sh12 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tVillage = c.T(79, 0);
  const tLoaf = c.T(79, 1);
  const tPc = c.T(79, 2);
  const tPaper = c.T(81, 0);
  const tw = walkKeys(t, [
    [0, 120],
    [3.4, 740],
    [99, 740],
  ]);
  const nw = walkKeys(t, [
    [0, -80],
    [0.5, -80],
    [3.9, 980],
    [99, 980],
  ]);
  const painting = t < 1.6;
  const jp = jalalPaint(t, {}, !painting);
  return {
    bg: "workshop",
    pal: PAL.morning,
    worktable: true,
    cam: cutCam(c, [
      [0, [900, 500, 1.12], [960, 496, 1.18]],
      [tLoaf, [980, 440, 2.0], [990, 436, 2.08]],
      [tPaper, [1060, 600, 2.9], [1065, 604, 3.0]],
    ]),
    bgFront: <DoorwayLife g={g} sid="sh12" />,
    actors: [
      live(
        {
          id: "T",
          x: tw.x,
          walk: tw.walk,
          walkBlend: tw.walkBlend,
          flip: false,
          expr: "smile",
          ...(tw.moving
            ? { look: 0.5, lookY: 0.02 }
            : lookSwitch(t, [
                [3.4, L("T", 740, [1380, 330])],
                [tPc, L("T", 740, [980, 330])],
              ])),
          notebook: true,
        },
        t,
        6,
        tw.moving ? 0.2 : 1,
      ),
      live(
        {
          id: "N",
          x: nw.x,
          walk: nw.walk,
          walkBlend: nw.walkBlend,
          flip: false,
          ...ex<Expr>(t, [
            [0, "neutral"],
            [4.0, "soft"],
          ]),
          ...(nw.moving
            ? { look: 0.5, lookY: 0.02 }
            : lookSwitch(t, [
                [3.9, L("N", 980, [1380, 330])],
                [tPaper + 0.2, L("N", 980, [1060, 560])],
              ])),
          tilt: nod(t, 4.3, 6),
          paper: true,
          hf: arm(t, restHand("N", 980, false), [
            [0, null],
            [tPaper, null],
            [tPaper + 0.6, [1060, 565]],
            [99, [1062, 566]],
          ]),
          z: "front",
        },
        t,
        8,
        nw.moving ? 0.2 : 1,
      ),
      live(
        {
          ...jp,
          ...ex<Expr>(t, [
            [0, "neutral"],
            [tVillage, "soft"],
            [tLoaf, "smile"],
            [tPc, "thinking"],
          ]),
          ...(painting
            ? {}
            : lookSwitch(t, [
                [1.6, L("J", 1380, [900, 330])],
                [tPaper + 0.3, L("J", 1380, [1060, 565])],
              ])),
          lean: painting ? jp.lean : 3,
          tilt: painting ? jp.tilt : laugh(t, tLoaf + 0.4, 1.2, 1.6),
        },
        t,
        1,
        painting ? 0.3 : 1,
      ),
    ],
    props: <PaintPotsAndTools x={1520} y={WT - 4} />,
  };
};

/* SH13 — Nabil spreads the layout and explains; Jalal studies the straight letters without curves */
export const sh13 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tN = c.T(83, 1);
  const tNsay = c.T(83, 2);
  const tLook = c.T(85, 0);
  const tStraight = c.T(87, 0);
  const tCurve = c.T(87, 1);
  const placed = t > 1.6;
  const nHand = arm(t, restHand("N", 990, false), [
    [0, [1062, 566]],
    [0.4, [1062, 566]],
    [1.6, [1150, WT - 20]],
    [tNsay, [1150, WT - 20]],
    [tNsay + 0.4, [1105, WT - 18]],
    [tNsay + 2.8, [1205, WT - 18]],
    [tLook - 0.3, [1205, WT - 18]],
    [tLook + 0.3, null],
  ]);
  const jHand = arm(t, restHand("J", 1380, true), [
    [0, [1310, WT - 12]],
    [tStraight, [1310, WT - 12]],
    [tStraight + 0.5, strokeHand(t, [1165, WT - 16], 90, 0.42)],
    [tCurve + 1.6, strokeHand(t, [1165, WT - 16], 90, 0.42)],
    [tCurve + 2.0, [1290, WT - 12]],
  ]);
  return {
    bg: "workshop",
    pal: PAL.morning,
    worktable: true,
    cam: cutCam(c, [
      [0, [1180, 470, 1.6], [1190, 466, 1.68]],
      [tN - 0.2, [1060, 450, 1.9], [1070, 446, 2.0]],
      [tLook, [1350, 440, 2.2], [1345, 446, 2.3]],
      [tStraight, [1160, 600, 2.9], [1185, 598, 3.05]],
      [tCurve + 0.2, [1280, 505, 2.15], [1290, 500, 2.25]],
    ]),
    bgFront: <DoorwayLife g={g} sid="sh13" />,
    actors: [
      live(
        {
          id: "N",
          x: 990,
          flip: false,
          expr: "soft",
          ...lookSwitch(t, [
            [0, L("N", 990, [1150, WT])],
            [tN - 0.1, L("N", 990, [1380, 330])],
            [tNsay + 0.3, L("N", 990, [1150, WT])],
            [tNsay + 2.2, L("N", 990, [1380, 330])],
          ]),
          lean: placed ? 6 : 2,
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
          x: 1380,
          flip: true,
          ...ex<Expr>(t, [
            [0, "neutral"],
            [tLook, "thinking"],
            [tStraight + 0.4, "stern"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 1380, [990, 330])],
            [tLook - 0.1, L("J", 1380, [1160, WT])],
          ]),
          look:
            (t > tLook
              ? L("J", 1380, [1160, WT]).look
              : L("J", 1380, [990, 330]).look) +
            shake(t, tCurve + 0.3, 0.12, 1.4, 2),
          lean: lerp(3, 11, ramp(t, tLook, tLook + 1)),
          tilt: lerp(0, 6, ramp(t, tLook, tLook + 1)),
          hf: jHand,
          brush: true,
        },
        t,
        1,
      ),
    ],
    props: (
      <>
        {placed && (
          <LayoutPaperSheet x={1155} y={WT - 18} s={0.68} showGuides />
        )}
        <PaintPotsAndTools x={1520} y={WT - 4} />
      </>
    ),
  };
};

/* SH14 — Jalal pushes back: taps the paper, then draws a flourish in the air (“অক্ষরের একটু সৌন্দর্য…”) */
export const sh14 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tJ1 = c.T(89, 1);
  const tJ2 = c.T(89, 2);
  const tJ3 = c.T(89, 3);
  const tap =
    Math.max(0, Math.sin((t - tJ1) * 9)) * 10 * win(t, tJ1, tJ1 + 1.5, 0.2);
  const u = clamp((t - tJ3 - 0.2) / 1.6);
  const flourish: V2 = [
    1290 - u * 120 + Math.sin(u * Math.PI * 2) * 24,
    470 - Math.sin(u * Math.PI) * 50 + Math.sin(u * Math.PI * 3) * 14,
  ];
  const jHand = arm(t, restHand("J", 1380, true), [
    [0, [1300, WT - 14]],
    [tJ1 - 0.2, [1300, WT - 14]],
    [tJ1 + 0.1, [1190, WT - 22 - tap]],
    [tJ2 - 0.3, [1190, WT - 22 - tap]],
    [tJ2, null],
    [tJ3, null],
    [tJ3 + 0.2, flourish],
    [tJ3 + 1.8, flourish],
    [tJ3 + 2.3, [1290, WT - 14]],
  ]);
  return {
    bg: "workshop",
    pal: PAL.morning,
    worktable: true,
    cam: cutCam(c, [
      [0, [1320, 435, 2.25], [1330, 430, 2.36]],
      [tJ2, [995, 440, 2.2], [1000, 438, 2.28]],
      [tJ3, [1250, 450, 1.85], [1240, 452, 1.95]],
    ]),
    bgFront: <DoorwayLife g={g} sid="sh14" />,
    actors: [
      live(
        {
          id: "N",
          x: 990,
          flip: false,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tJ2 + 1.0, "neutral"],
            [tJ3 + 1.6, "soft"],
          ]),
          ...lookSwitch(t, [
            [0, L("N", 990, [1380, 330])],
            [tJ1 + 0.2, L("N", 990, [1190, WT])],
            [tJ1 + 1.2, L("N", 990, [1380, 330])],
            [tJ3 + 0.3, L("N", 990, [1250, 450])],
          ]),
          tilt: nod(t, tJ3 + 1.8, 3),
          hr: [960, 700],
          z: "front",
        },
        t,
        8,
      ),
      live(
        {
          id: "J",
          x: 1380,
          flip: true,
          expr: "stern",
          ...lookSwitch(t, [
            [0, L("J", 1380, [1190, WT])],
            [tJ1 + 1.4, L("J", 1380, [990, 330])],
            [tJ3 + 0.2, L("J", 1380, [1240, 460])],
            [tJ3 + 1.9, L("J", 1380, [990, 330])],
          ]),
          lean: 3 + 4 * win(t, tJ1, tJ1 + 1.5),
          hf: jHand,
          brush: true,
        },
        t,
        1,
      ),
    ],
    props: (
      <>
        <LayoutPaperSheet x={1145} y={WT - 18} s={0.62} showGuides />
        <SignboardV1
          x={1355}
          y={WT - 22}
          s={0.46}
          ropes={false}
          paintProgress={0.85}
        />
        <PaintPotsAndTools x={1540} y={WT - 4} />
      </>
    ),
  };
};

// keep tree-shaking quiet for helpers used only in some builds
void pick;
