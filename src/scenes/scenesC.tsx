// SH28–SH40 — every beat anchored to narration cues via c.T(line,k) / c.E(line,k)
import { PAL } from "../art/palette";
import type { Expr } from "../art/Person";
import {
  SignboardV2,
  JalalShopBoard,
  PaintPotsAndTools,
  Rickshaw,
  BookStack,
} from "../art/Props";
import { Bunting } from "../art/BgLife";
import { clamp, lerp, V2, bounceOut, easeOut } from "../lib/anim";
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
} from "./kit";
import { BazaarLife, DoorwayLife, Passer, Flash } from "./common";

const SUB: V2 = [1100, 282]; // lower line of Board V2
const L = lookAt;
const WT = WORKTABLE_Y;
const V2B: V2 = [1285, WT - 26]; // Board V2 on the worktable

/* SH28 — Painting Board V2 letter by letter; “কম্পিউটারে কি সবকিছু হয়?” — “সব না চাচা…” — “এইবার ঠিক কথা কইছো।” */
export const sh28 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tBig = c.T(235, 0);
  const tSub = c.T(235, 1);
  const tAskN = c.T(237, 0);
  const tJ = c.T(237, 1);
  const tN = c.T(239, 1);
  const tSmirk = c.T(241, 0);
  const tJ2 = c.T(241, 1);
  const prog = clamp(
    lerp(
      0.2,
      0.86,
      ramp(t, 0.4, tAskN, (x) => x),
    ) +
      0.14 * ramp(t, tSmirk, c.d, (x) => x),
    0,
    1,
  );
  const talking = t > tJ - 0.3 && t < tN + 4.2;
  const p = jalalPaint(t, { expr: "smile" }, talking, "#ffe054");
  const subFocus = t > tSub && t < tAskN;
  const jHand = talking
    ? arm(t, restHand("J", 1380, true), [
        [tJ - 0.3, p.hf ?? null],
        [tJ + 0.2, null],
        [tN + 4.0, null],
      ])
    : subFocus
      ? strokeHand(t, [1290, WT - 6], 120, 0.5)
      : p.hf;
  return {
    bg: "workshop",
    pal: PAL.morning,
    worktable: true,
    cam: cutCam(c, [
      [0, [1200, 470, 1.8], [1215, 466, 1.9]],
      [tBig, [1265, 588, 2.9], [1305, 588, 2.95]],
      [tSub, [1330, 495, 2.25], [1335, 490, 2.35]],
      [tAskN, [1210, 455, 1.78], [1220, 450, 1.85]],
      [tJ, [1360, 440, 2.3], [1355, 436, 2.4]],
      [tN - 0.2, [1010, 445, 2.15], [1015, 440, 2.25]],
      [tSmirk, [1200, 450, 1.8], [1205, 446, 1.9]],
    ]),
    bgFront: <DoorwayLife g={g} sid="sh28" />,
    actors: [
      live(
        {
          id: "N",
          x: 990,
          flip: false,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tN - 0.8, "smile"],
          ]),
          ...lookSwitch(t, [
            [0, L("N", 990, V2B)],
            [3.5, L("N", 990, [1070, 600])],
            [6.0, L("N", 990, V2B)],
            [tJ, L("N", 990, [1380, 330])],
            [tJ2 + 1.2, L("N", 990, V2B)],
          ]),
          lean: t < tJ ? 6 : 2,
          tilt: laugh(t, tJ2 + 0.3, 1.5, 2.2) + nods(t, [tJ + 2.2], 4),
          paper: true,
          hf: arm(t, restHand("N", 990, false), [
            [0, [1068, 600]],
            [tN - 0.3, [1068, 600]],
            [tN, null],
            [tN + 3.9, null],
            [tN + 4.3, [1068, 600]],
          ]),
          z: "front",
        },
        t,
        8,
      ),
      live(
        {
          ...p,
          ...ex<Expr>(t, [
            [0, "smile"],
            [tAskN, "thinking"],
            [tSmirk, "smile"],
          ]),
          ...(talking
            ? lookSwitch(t, [[tJ - 0.3, L("J", 1380, [990, 330])]])
            : subFocus
              ? L("J", 1380, [1290, WT])
              : {}),
          lean: talking ? 4 : p.lean,
          tilt:
            (talking ? 0 : (p.tilt ?? 0)) +
            nods(t, [tJ2 + 0.2, tJ2 + 0.9], 5) +
            laugh(t, tJ2 + 0.5, 1.4, 1.8),
          hf: jHand,
        },
        t,
        1,
        talking ? 1 : 0.3,
      ),
    ],
    props: (
      <>
        <SignboardV2
          x={V2B[0]}
          y={V2B[1]}
          s={0.58}
          ropes={false}
          paintProgress={prog}
          subLineScale={0.74}
        />
        <PaintPotsAndTools x={1545} y={WT - 4} openPot />
      </>
    ),
  };
};

/* SH29 — Noon slides into afternoon; the board looks different; “শেষ পরীক্ষা তখনো বাকি” */
export const sh29 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tBoard = c.T(245, 0);
  const tTest = c.T(247, 0);
  return {
    bg: "workshop",
    pal: PAL.afternoon,
    worktable: true,
    cam: cutCam(c, [
      [0, [1180, 470, 1.5], [1220, 462, 1.62]],
      [tBoard, [1300, 500, 2.0], [1305, 495, 2.1]],
      [tTest, [1200, 455, 1.7], [1210, 450, 1.8]],
    ]),
    bgFront: <DoorwayLife g={g} sid="sh29" />,
    actors: [
      live(
        {
          id: "N",
          x: 990,
          flip: false,
          expr: "smile",
          ...lookSwitch(t, [
            [0, L("N", 990, V2B)],
            [tTest + 0.4, L("N", 990, [1420, 330])],
            [tTest + 1.6, L("N", 990, [280, 450])],
          ]),
          tilt: nods(t, [tTest + 1.2], 5),
          paper: true,
          hf: [1068, 590],
          z: "front",
        },
        t,
        8,
      ),
      live(
        {
          id: "J",
          x: 1420,
          flip: true,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tBoard, "smile"],
            [tTest, "thinking"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 1420, V2B)],
            [tTest + 0.3, L("J", 1420, [990, 330])],
            [tTest + 1.7, L("J", 1420, [280, 450])],
          ]),
          lean: -2,
          tilt: -3 + nod(t, tBoard + 1.2, 4),
          hf: t < tTest ? wipeHand(t, [1360, 560], 26, 1.2) : [1360, 560],
          hr: t < tTest ? [1385, 572] : null,
          brush: true,
        },
        t,
        1,
      ),
    ],
    props: (
      <>
        <SignboardV2
          x={1265}
          y={WT - 26}
          s={0.58}
          ropes={false}
          paintProgress={1}
          subLineScale={0.74}
        />
        <PaintPotsAndTools x={1555} y={WT - 4} />
      </>
    ),
  };
};

/* SH30 — Board V2 hung; Jalal & Nabil cross the road to test it; “এইবার কী মনে হয়?” */
export const sh30 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tCross = c.T(255, 0);
  const tJ = c.T(257, 1);
  const hang = bounceOut(clamp((t - 0.4) / 1.8));
  const signY = lerp(205, SIGN_MOUNT_POS[1], hang);
  const holding = t < 2.6;
  const jw = walkKeys(t, [
    [0, 760],
    [tCross - 0.2, 760],
    [tCross + 2.4, 640],
    [99, 640],
  ]);
  const nw = walkKeys(t, [
    [0, 1480],
    [tCross, 1480],
    [tCross + 2.8, 790],
    [99, 790],
  ]);
  return {
    bg: "bazaar",
    pal: PAL.afternoon,
    bgProps: { openShutter: true, dusk: true },
    cam: cutCam(c, [
      [0, [1100, 380, 1.5], [1100, 370, 1.58]],
      [tCross, [960, 495, 1.12], [930, 495, 1.18]],
      [tJ - 0.6, [720, 450, 1.95], [730, 446, 2.05]],
    ]),
    bgFront: (
      <SignboardV2 x={mountX()} y={signY} s={0.92} subLineScale={0.74} />
    ),
    mid: <BazaarLife g={g} density={1} />,
    actors: [
      live(
        {
          id: "J",
          x: jw.x,
          walk: jw.walk,
          walkBlend: jw.walkBlend,
          flip: jw.moving ? true : false,
          expr: holding ? "neutral" : "thinking",
          ...(jw.moving
            ? { look: 0.3, lookY: -0.2 }
            : t > tJ - 0.2
              ? L("J", 640, [790, 330])
              : L("J", jw.x, sg())),
          hf: holding ? [912, signY + 48] : null,
          hr: holding ? [902, signY + 12] : null,
          tilt: holding ? -5 : -3,
          z: "front",
        },
        t,
        1,
        jw.moving ? 0.2 : 1,
      ),
      live(
        {
          id: "N",
          x: nw.x,
          walk: nw.walk,
          walkBlend: nw.walkBlend,
          flip: nw.moving ? true : holding ? true : false,
          expr: "thinking",
          ...(nw.moving ? { look: 0.2, lookY: -0.2 } : L("N", nw.x, sg())),
          tilt: holding ? -5 : -6 + Math.sin(t * 0.8) * 1.5,
          hf: holding ? [1288, signY + 48] : null,
          hr: holding ? [1298, signY + 12] : null,
          z: "front",
        },
        t,
        8,
        nw.moving ? 0.2 : 1,
      ),
    ],
  };
};

/* SH31 — Nabil studies it: “পাতাঘর পড়া যায়। কিন্তু নিচের লাইনটা…” — Jalal bristles, but stays quiet */
export const sh31 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tN1 = c.T(261, 1);
  const tN2 = c.T(261, 2);
  const tIrk = c.T(263, 0);
  const tQuiet = c.T(265, 0);
  const nRest = restHand("N", 790, false);
  return {
    bg: "bazaar",
    pal: PAL.afternoon,
    bgProps: { openShutter: true, dusk: true },
    cam: cutCam(c, [
      [0, [820, 445, 1.95], [835, 440, 2.08]],
      [tN2 + 0.6, [945, 300, 2.25], [950, 305, 2.35]],
      [tIrk, [700, 430, 2.4], [700, 434, 2.55]],
      [tQuiet + 0.5, [740, 445, 2.0], [745, 440, 2.1]],
    ]),
    bgFront: (
      <SignboardV2
        x={mountX()}
        y={SIGN_MOUNT_POS[1]}
        s={0.92}
        subLineScale={0.74}
      />
    ),
    mid: <BazaarLife g={g} density={1} />,
    actors: [
      live(
        {
          id: "J",
          x: 640,
          flip: false,
          ...ex<Expr>(t, [
            [0, "thinking"],
            [tN1 + 0.4, "smile"],
            [tN2 + 0.6, "neutral"],
            [tIrk, "bitter"],
            [tQuiet + 0.6, "soft"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 640, sg())],
            [tN1 - 0.1, L("J", 640, [790, 330])],
            [tN2 + 0.8, L("J", 640, SUB)],
            [tIrk + 0.2, { look: -0.35, lookY: 0.25 }],
            [tQuiet + 0.4, L("J", 640, SUB)],
          ]),
          lean: sigh(t, tIrk + 0.3, 4, 2) + take(t, tN2 + 0.5, -2, 0.7),
          tilt: -4 + nod(t, tQuiet + 1.0, 4),
          z: "front",
        },
        t,
        1,
      ),
      live(
        {
          id: "N",
          x: 790,
          flip: false,
          ...ex<Expr>(t, [
            [0, "thinking"],
            [tN1, "smile"],
            [tN2, "soft"],
          ]),
          ...lookSwitch(t, [
            [0, L("N", 790, sg())],
            [tN1 + 0.2, L("N", 790, [640, 330])],
            [tN2, L("N", 790, SUB)],
            [tN2 + 2.6, L("N", 790, [640, 330])],
          ]),
          tilt: -6 + Math.sin(t * 0.8) * 1.2 + nod(t, tN1 + 0.3, 5),
          hf:
            t > tN2 - 0.1 && t < tN2 + 3.4
              ? pointTo(t, tN2, nRest, [985, 300], 2.6, 0.5)
              : null,
          paper: true,
          z: "front",
        },
        t,
        8,
      ),
    ],
  };
};

/* SH32 — The lower line is enlarged on Nabil's advice */
export const sh32 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const subScale = lerp(0.74, 1.08, ramp(t, 0.4, c.E(267, 0)));
  return {
    bg: "bazaar",
    pal: PAL.afternoon,
    bgProps: { openShutter: true, dusk: true },
    cam: cutCam(c, [
      [0, [1110, 290, 2.75], [1110, 286, 2.6]],
      [2.6, [1120, 400, 1.5], [1120, 395, 1.56]],
    ]),
    bgFront: (
      <SignboardV2
        x={mountX()}
        y={SIGN_MOUNT_POS[1]}
        s={0.92}
        subLineScale={subScale}
      />
    ),
    mid: <BazaarLife g={g} density={1} />,
    actors: [
      live(
        {
          id: "J",
          x: 760,
          flip: false,
          expr: "thinking",
          ...L("J", 760, SUB),
          hf: strokeHand(t, [1055, 300], 90, 0.7),
          brush: true,
          brushPaint: "#f7f4e6",
          z: "front",
        },
        t,
        1,
        0.4,
      ),
      live(
        {
          id: "N",
          x: 1480,
          flip: true,
          expr: "smile",
          ...L("N", 1480, SUB),
          tilt: nod(t, 2.9, 4),
          hf: [1190, 300],
          ruler: true,
          z: "front",
        },
        t,
        8,
      ),
    ],
  };
};

const RK_S = 2.6; // rickshaw scale matched to the characters (seat ≈ hip height)
const RK_STOP = 540;

/* SH33 — A rickshaw rolls up and stops (bell, wheels); the lady asks; Tania answers; she steps down and goes in */
export const sh33 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tStop = c.E(273, 0);
  const tAskN = c.T(275, 0);
  const tW = c.T(275, 1);
  const tT = c.T(277, 1);
  const tDown = c.T(279, 0);
  const u = clamp(t / tStop);
  const rickX = lerp(-760, RK_STOP, easeOut(u));
  const dist = rickX + 760;
  const wheelRot = (dist / (52 * RK_S)) * (180 / Math.PI);
  const seatX = rickX - 96 * RK_S;
  const footY = 930 - 38 * RK_S;
  const WSIT = 128;
  const down = t > tDown;
  const ww = walkKeys(t, [
    [0, seatX + 120],
    [tDown + 0.8, seatX + 120],
    [tDown + 3.2, 780],
    [99, 780],
  ]);
  const stepK = ramp(t, tDown, tDown + 0.8);
  const rx = rickX + 250;
  const rMoving = t < tStop - 0.1;
  return {
    bg: "bazaar",
    pal: PAL.afternoon,
    bgProps: { openShutter: true, dusk: true },
    cam: cutCam(c, [
      [0, [960, 540, 1.0], [960, 530, 1.04]],
      [tAskN, [735, 455, 1.6], [742, 450, 1.67]],
      [tT - 0.4, [1400, 440, 2.0], [1405, 436, 2.1]],
      [tDown, [880, 490, 1.25], [930, 485, 1.32]],
    ]),
    bgFront: (
      <>
        <SignboardV2
          x={mountX()}
          y={SIGN_MOUNT_POS[1]}
          s={0.92}
          subLineScale={1.08}
        />
        <BazaarLife g={g} density={1} cyclist={false} />
      </>
    ),
    actors: [
      live(
        {
          id: "R",
          x: rx,
          walk: rMoving ? dist / 46 : null,
          walkBlend: rMoving ? Math.min(1, (tStop - t) / 0.5) : 0,
          flip: false,
          expr: "neutral",
          ...(rMoving
            ? { look: 0.5, lookY: 0.05 }
            : lookSwitch(t, [
                [tStop, { look: -0.5, lookY: 0 }],
                [tStop + 4.5, L("R", rx, sg())],
                [tT, L("R", rx, [1470, 330])],
              ])),
          hr: [rickX + 150, 930 - 136 * RK_S],
          hf: t > tStop + 1.4 && t < tStop + 3.0 ? [rx + 30, 300] : null, // wipes his brow
          z: "front",
        },
        t,
        31,
        rMoving ? 0.2 : 1,
      ),
      live(
        {
          id: "W",
          x: down
            ? ww.moving || t > tDown + 0.8
              ? ww.x
              : lerp(seatX, seatX + 120, stepK)
            : seatX,
          y: down ? lerp(footY, 930, stepK) : footY,
          sit: down ? lerp(WSIT, 0, stepK) : WSIT,
          walk: ww.walk,
          walkBlend: ww.walkBlend,
          flip: false,
          ...ex<Expr>(t, [
            [0, "neutral"],
            [tAskN, "thinking"],
            [tT + 0.3, "smile"],
          ]),
          ...lookSwitch(t, [
            [0, { look: 0.5, lookY: 0.05 }],
            [tStop - 0.4, L("W", seatX, sg(), footY, 1, WSIT)],
            [tW - 0.2, L("W", seatX, [1470, 330], footY, 1, WSIT)],
            [tT + 1.6, L("W", seatX, sg(), footY, 1, WSIT)],
            [tDown + 0.8, { look: 0.5, lookY: 0.05 }],
          ]),
          hf:
            !down && t > tStop - 0.3 && t < tW - 0.2
              ? pointTo(
                  t,
                  tStop,
                  [seatX + 60, 690],
                  [seatX + 170, 480],
                  tW - tStop - 1.2,
                  0.4,
                )
              : null,
          z: "front",
        },
        t,
        33,
      ),
      live(
        {
          id: "T",
          x: 1470,
          flip: true,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tW, "smile"],
          ]),
          ...lookSwitch(t, [
            [0, L("T", 1470, [1395, 645])],
            [tStop - 0.6, L("T", 1470, [seatX, 470])],
            [tDown + 0.8, L("T", 1470, [ww.x, 330])],
          ]),
          tilt: nod(t, tT + 0.2, 5),
          hf: arm(t, restHand("T", 1470, true), [
            [0, wipeHand(t, [1395, 640], 26, 1.6)],
            [tStop - 1.0, wipeHand(t, [1395, 640], 26, 1.6)],
            [tStop - 0.4, null],
            [tT + 0.4, null],
            [tT + 0.8, [1340, 540]], // welcomes her inside
            [tT + 2.4, [1340, 540]],
            [tT + 2.9, null],
          ]),
          notebook: false,
          z: "front",
        },
        t,
        6,
      ),
      live(
        {
          id: "J",
          x: 1610,
          flip: true,
          expr: "soft",
          ...lookSwitch(t, [
            [0, L("J", 1610, [rx, 450])],
            [tW, L("J", 1610, [seatX, 470])],
            [tT, L("J", 1610, [1470, 330])],
            [tDown + 1.2, L("J", 1610, sg())],
          ]),
        },
        t,
        1,
      ),
      live(
        {
          id: "N",
          x: 1750,
          flip: true,
          expr: "smile",
          ...lookSwitch(t, [
            [0, L("N", 1750, [rx, 450])],
            [tW, L("N", 1750, [seatX, 470])],
            [tDown + 1.0, L("N", 1750, [1610, 330])],
          ]),
          tilt: nod(t, tDown + 1.4, 4),
        },
        t,
        8,
      ),
    ],
    props: (
      <>
        <BookStack x={1395} y={648} s={1} />
        <Rickshaw x={rickX} y={930} s={RK_S} wheelRot={wheelRot} />
      </>
    ),
  };
};

/* SH34 — She goes in; Jalal looks up: his letters are not just hanging — they guide people */
export const sh34 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tFirst = c.T(283, 0);
  const tGuide = c.T(283, 1);
  const ww = walkKeys(t, [
    [0, 780],
    [2.8, 1110],
    [99, 1110],
  ]);
  const seatX = RK_STOP - 96 * RK_S;
  const rx = RK_STOP + 250;
  return {
    bg: "bazaar",
    pal: PAL.afternoon,
    bgProps: { openShutter: true, dusk: true },
    cam: cutCam(c, [
      [0, [1180, 470, 1.4], [1210, 460, 1.5]],
      [tFirst, [1460, 420, 2.3], [1460, 428, 2.7]],
      [tGuide - 0.3, [1170, 380, 1.5], [1140, 400, 1.42]],
    ]),
    bgFront: (
      <>
        <SignboardV2
          x={mountX()}
          y={SIGN_MOUNT_POS[1]}
          s={0.92}
          subLineScale={1.08}
        />
        (
        <>
          <BazaarLife g={g} density={1} cyclist={false} />
          <Passer
            t={t}
            g={g}
            id="X3"
            keys={[
              [0, -200],
              [tGuide - 3.4, -200],
              [tGuide - 0.2, 760],
              [tGuide + 1.2, 760],
              [tGuide + 3.4, 1080],
            ]}
            y={905}
            scale={0.94}
            seed={61}
            look={0.4}
            extra={{
              lookY: t > tGuide - 0.2 && t < tGuide + 1.2 ? -0.6 : 0,
              tilt: t > tGuide - 0.2 && t < tGuide + 1.2 ? -6 : 0,
              op: t > tGuide + 2.8 ? clamp(1 - (t - tGuide - 2.8) / 0.6) : 1,
            }}
          />
        </>
        )
      </>
    ),
    actors: [
      live(
        {
          id: "R",
          x: rx,
          flip: true,
          expr: "neutral",
          lean: 6,
          ...L("R", rx, [1460, 330]),
          hr: [RK_STOP + 150, 930 - 136 * RK_S],
          hf: wipeHand(t, [rx - 40, 640], 20, 1.8),
          z: "front",
        },
        t,
        31,
      ),
      ...(t < 3.6
        ? [
            live(
              {
                id: "W" as const,
                x: ww.x,
                walk: ww.walk,
                walkBlend: ww.walkBlend,
                flip: false,
                expr: "smile" as Expr,
                look: 0.5,
                lookY: 0,
                op: t > 2.6 ? clamp(1 - (t - 2.6) / 0.9) : 1,
              },
              t,
              33,
              0.2,
            ),
          ]
        : []),
      live(
        {
          id: "T",
          x: 1470,
          flip: false,
          expr: "smile",
          ...L("T", 1470, [ww.x, 330]),
          op: t > 3.0 ? clamp(1 - (t - 3.0) / 0.8) : 1,
        },
        t,
        6,
      ),
      live(
        {
          id: "J",
          x: 1610,
          flip: true,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tFirst + 1.0, "smile"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 1610, [ww.x, 330])],
            [2.4, L("J", 1610, sg())],
            [tGuide + 0.2, L("J", 1610, [800, 300])],
            [tGuide + 1.4, L("J", 1610, sg())],
          ]),
          lean: -2 * ramp(t, tFirst, tFirst + 2),
          tilt: -5 + nods(t, [tGuide + 1.6], 4),
          z: "front",
        },
        t,
        1,
      ),
      live(
        {
          id: "N",
          x: 1750,
          flip: true,
          expr: "smile",
          ...lookSwitch(t, [
            [0, L("N", 1750, sg())],
            [tFirst + 2, L("N", 1750, [1610, 330])],
          ]),
          tilt: nod(t, tFirst + 2.8, 4),
        },
        t,
        8,
      ),
    ],
    props: (
      <>
        <Rickshaw x={RK_STOP} y={930} s={RK_S} wheelRot={0} />
        {seatX < 0 && null}
      </>
    ),
  };
};

/* SH35 — Opening day inside the bookshop: kids handle books, read on the mat, question Tania; Nabil photographs; Jalal readies to leave */
export const sh35 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tKids = c.T(289, 0);
  const tMat = c.T(289, 1);
  const tPhoto = c.T(291, 0);
  const tLeave = c.T(293, 0);
  const shots = [tPhoto + 0.8, tPhoto + 1.9, tPhoto + 2.6];
  const jw = walkKeys(t, [
    [0, 1010],
    [tLeave + 0.4, 1010],
    [tLeave + 3.2, 480],
    [99, 480],
  ]);
  const k1Ask = win(t, tMat + 1.8, tMat + 4.4, 0.3);
  return {
    bg: "bookshop",
    pal: PAL.ending,
    cam: cutCam(c, [
      [0, [960, 520, 1.08], [1000, 515, 1.16]],
      [tKids, [760, 470, 1.8], [780, 466, 1.9]],
      [tMat, [1395, 730, 2.6], [1388, 726, 2.7]],
      [tMat + 1.8, [760, 480, 1.9], [770, 476, 2.0]],
      [tPhoto, [480, 450, 1.8], [490, 446, 1.9]],
      [tLeave, [760, 500, 1.3], [700, 500, 1.36]],
    ]),
    bgFront: <Bunting t={g} x0={120} x1={1800} y={120} n={14} />,
    front: <Flash t={t} at={shots} />,
    actors: [
      live(
        {
          id: "T",
          x: 640,
          flip: false,
          ...ex<Expr>(t, [
            [0, "smile"],
            [tMat + 1.8, "soft"],
          ]),
          ...(k1Ask > 0.5
            ? L("T", 640, [800, 640])
            : lookSwitch(t, [
                [0, L("T", 640, [1300, 760])],
                [tKids, L("T", 640, [800, 600])],
              ])),
          lean: 8 * k1Ask,
          tilt: nods(t, [tMat + 3.2, tMat + 4.0], 5),
          hf: k1Ask > 0.5 ? [760, 600] : null,
          notebook: true,
        },
        t,
        6,
      ),
      live(
        {
          id: "K1",
          x: 820,
          flip: true,
          ...ex<Expr>(t, [
            [0, "smile"],
            [tMat + 1.8, "thinking"],
            [tMat + 4.4, "smile"],
          ]),
          ...(k1Ask > 0.5
            ? L("K1", 820, [640, 330])
            : L("K1", 820, [720, 520])),
          hf: arm(t, restHand("K1", 820, true, false, 930, 1), [
            [0, null],
            [tKids, null],
            [tKids + 0.6, [730, 560]], // pulls a book off the shelf
            [tKids + 1.6, [770, 640]],
            [tMat + 1.6, [770, 640]],
            [tMat + 2.0, [740, 600]],
            [tMat + 4.2, [740, 600]],
            [tMat + 4.6, [770, 650]],
          ]),
          notebook: t > tKids + 1.0,
          z: "front",
        },
        t,
        22,
      ),
      live(
        {
          id: "K2",
          x: 1300,
          y: 880,
          sit: 160,
          flip: false,
          expr: "smile",
          ...L("K2", 1300, [1420, 840], 880, 1, 160),
          tilt: 6 + Math.sin(t * 0.9) * 2,
          hf: [1420 + ((t * 0.4) % 1 > 0.85 ? 20 : 0), 820],
          hr: [1380, 828],
          notebook: true,
          z: "front",
        },
        t,
        21,
      ),
      live(
        {
          id: "N",
          x: 380,
          flip: false,
          expr: "smile",
          ...L("N", 380, [900, 600]),
          phone: true,
          hf: t > tPhoto - 0.4 && t < tPhoto + 3.2 ? [455, 440] : [450, 620],
        },
        t,
        8,
      ),
      live(
        {
          id: "J",
          x: jw.x,
          walk: jw.walk,
          walkBlend: jw.walkBlend,
          flip: jw.flip ?? false,
          ...ex<Expr>(t, [
            [0, "smile"],
            [tLeave, "soft"],
          ]),
          ...(jw.moving
            ? { look: -0.5, lookY: 0.05 }
            : lookSwitch(t, [
                [0, L("J", 1010, [1300, 800])],
                [tKids, L("J", 1010, [770, 600])],
                [tMat, L("J", 1010, [1300, 800])],
                [tPhoto, L("J", 1010, [380, 330])],
              ])),
          tilt: nods(t, [tMat + 1.0, tPhoto + 1.2], 4),
          brush: true,
        },
        t,
        1,
        jw.moving ? 0.2 : 1,
      ),
    ],
    props: (
      <>
        <BookStack x={1460} y={880} s={0.95} />
        <BookStack x={780} y={680} s={1} />
      </>
    ),
  };
};

/* SH36 — Outside: Nabil calls; hesitates; asks to learn hand lettering; Jalal surprised; Nabil explains */
export const sh36 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tN1 = c.T(295, 0);
  const tJ1 = c.T(297, 1);
  const tHes = c.T(299, 0);
  const tN2 = c.T(299, 1);
  const tSurp = c.T(301, 0);
  const tJ2 = c.T(303, 1);
  const tN3 = c.T(305, 1);
  const tN4 = c.T(305, 2);
  const jw = walkKeys(t, [
    [0, 1120],
    [tN1 + 0.6, 1300],
    [tN3 + 1.0, 1300],
    [tN3 + 3.2, 1110],
    [99, 1110],
  ]);
  const jFlip = jw.moving ? (jw.flip ?? false) : t > tN1 + 0.6;
  const fidget = win(t, tHes, tN2, 0.3);
  return {
    bg: "bazaar",
    pal: PAL.ending,
    bgProps: { openShutter: true },
    cam: cutCam(c, [
      [0, [1060, 470, 1.55], [1080, 466, 1.62]],
      [tJ1 - 0.4, [1290, 440, 2.2], [1290, 436, 2.3]],
      [tHes, [828, 432, 2.8], [831, 430, 2.9]],
      [tSurp, [1290, 430, 2.3], [1290, 436, 2.45]],
      [tN3, [960, 450, 1.75], [980, 446, 1.85]],
      [tN4, [850, 440, 2.3], [855, 440, 2.4]],
    ]),
    bgFront: (
      <SignboardV2
        x={mountX()}
        y={SIGN_MOUNT_POS[1]}
        s={0.92}
        subLineScale={1.08}
      />
    ),
    mid: <BazaarLife g={g} density={1} />,
    actors: [
      live(
        {
          id: "N",
          x: 820,
          flip: false,
          ...ex<Expr>(t, [
            [0, "smile"],
            [tHes, "worried"],
            [tN2 + 1.2, "soft"],
          ]),
          ...lookSwitch(t, [
            [0, L("N", 820, [1250, 330])],
            [tHes + 0.2, L("N", 820, [950, 760])],
            [tN2 - 0.2, L("N", 820, [jw.x, 330])],
          ]),
          lean: 3 + 3 * fidget,
          hr: arm(t, restHand("N", 820, false, true), [
            [0, null],
            [tHes + 0.1, null],
            [tHes + 0.5, [770, 430]],
            [tN2 - 0.1, [774, 426]],
            [tN2 + 0.35, null],
          ]), // rubs the back of his neck
          z: "front",
        },
        t,
        8,
      ),
      live(
        {
          id: "J",
          x: jw.x,
          walk: jw.walk,
          walkBlend: jw.walkBlend,
          flip: jFlip,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tSurp, "surprised"],
            [tJ2 + 2.0, "thinking"],
            [tN4, "soft"],
          ]),
          ...(jw.moving
            ? { look: jFlip ? -0.5 : 0.5, lookY: 0.05 }
            : lookSwitch(t, [
                [0, L("J", jw.x, [820, 330])],
                [tN4 + 0.2, L("J", jw.x, [jw.x - 60, 560])],
                [tN4 + 1.4, L("J", jw.x, [820, 330])],
              ])),
          lean: take(t, tSurp, -5, 0.9),
          tilt: nods(t, [tN3 + 4.0, tN3 + 6.5], 4),
          hf: arm(t, restHand("J", jw.x, true), [
            [0, null],
            [tN4, null],
            [tN4 + 0.5, [jw.x - 60, 560]], // looks at his own hand
            [c.d, [jw.x - 60, 560]],
          ]),
          brush: true,
          z: "front",
        },
        t,
        1,
        jw.moving ? 0.2 : 1,
      ),
    ],
  };
};

/* SH37 — The brush handoff (start → contact → release → recovery), “শিখমু দুইজনেই…” — “ঠিক আছে চাচা। কথা রইল।” */
export const sh37 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tStart = c.T(309, 0);
  const contactT = tStart + 1.6;
  const releaseT = tStart + 2.5;
  const tJ = c.T(311, 0);
  const tJ2 = c.T(311, 1);
  const tJ3 = c.T(311, 2);
  const tLaugh = c.T(313, 0);
  const tN = c.T(315, 0);
  const tDeal = c.T(315, 1);
  const meet: V2 = [965, 520];
  const nHasBrush = t >= contactT + 0.3;
  const jHand = arm(t, restHand("J", 1110, true), [
    [0, [1050, 600]],
    [tStart, [1050, 600]],
    [contactT, meet],
    [releaseT, meet],
    [releaseT + 0.8, null],
    [tJ2, null],
    [tJ2 + 0.3, [960, 470]], // “তুমি আমারে…” toward Nabil
    [tJ3 - 0.2, [960, 470]],
    [tJ3 + 0.2, [1080, 470]], // “আমি তোমারে…” own chest
    [tJ3 + 1.4, [1080, 470]],
    [tJ3 + 1.8, null],
    [tDeal - 0.3, null],
    [tDeal + 0.2, [875, 470]], // pats Nabil's shoulder
    [99, [875, 470]],
  ]);
  const nHand = arm(t, restHand("N", 825, false), [
    [0, null],
    [tStart + 0.4, null],
    [contactT, [meet[0] - 6, meet[1] + 3]],
    [releaseT + 0.2, [meet[0] - 6, meet[1] + 3]],
    [releaseT + 1.0, [920, 540]], // feels the weight
    [tN - 0.2, [920, 540]],
    [tN + 0.2, null],
  ]);
  return {
    bg: "bazaar",
    pal: PAL.ending,
    bgProps: { openShutter: true },
    cam: cutCam(c, [
      [0, [965, 450, 1.9], [965, 446, 2.0]],
      [tStart, [965, 505, 2.55], [965, 500, 2.75]],
      [tJ, [1110, 430, 2.2], [1110, 434, 2.3]],
      [tLaugh, [965, 440, 1.85], [965, 435, 1.95]],
    ]),
    bgFront: (
      <SignboardV2
        x={mountX()}
        y={SIGN_MOUNT_POS[1]}
        s={0.92}
        subLineScale={1.08}
      />
    ),
    mid: <BazaarLife g={g} density={1} />,
    actors: [
      live(
        {
          id: "N",
          x: 825,
          flip: false,
          ...ex<Expr>(t, [
            [0, "soft"],
            [releaseT, "surprised"],
            [tJ + 0.6, "smile"],
          ]),
          ...lookSwitch(t, [
            [0, L("N", 825, [1110, 330])],
            [tStart + 0.3, L("N", 825, meet)],
            [releaseT + 1.2, L("N", 825, [1110, 330])],
          ]),
          lean: 3 + laugh(t, tLaugh, 1.6, 2),
          tilt: laugh(t, tLaugh, 1.8, 2.6) + nods(t, [tDeal + 0.2], 5),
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
          x: 1110,
          flip: true,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tJ - 0.4, "smile"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 1110, [825, 330])],
            [tStart + 0.3, L("J", 1110, meet)],
            [releaseT + 0.8, L("J", 1110, [825, 330])],
          ]),
          lean: 2,
          tilt: nods(t, [tDeal + 0.4], 4),
          hf: jHand,
          brush: !nHasBrush,
          brushPaint: "#2e7045",
          z: "front",
        },
        t,
        1,
      ),
    ],
  };
};

/* SH38 — Before closing: Jalal asks Tania; she agrees; he dips the brush; ‘অক্ষর: জলাল’; Nabil writes ‘নকশা: নাবিল’ */
export const sh38 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tJ = c.T(325, 1);
  const tT = c.T(327, 1);
  const tDip = c.T(329, 0);
  const tCorner = c.T(331, 0);
  const jS = c.T(333, 0);
  const jE = c.E(333, 1);
  const nPrep = c.T(335, 0);
  const nS = c.T(337, 0);
  const nE = c.E(337, 1);
  const tBoth = c.T(339, 0);
  const tFeel = c.T(343, 0);
  const sig = 0.5 * ramp(t, jS, jE, (x) => x) + 0.5 * ramp(t, nS, nE, (x) => x);
  const pot: V2 = [1265, 560];
  const jHand = arm(t, restHand("J", 800, false), [
    [0, null],
    [tDip - 0.2, null],
    [tDip + 0.6, [pot[0] - 20, pot[1] - 8]],
    [tDip + 1.3, [pot[0] - 20, pot[1] - 8]],
    [tCorner, [940, 312]],
    [jS, [940, 312]],
    [jE, [1012, 306]],
    [jE + 0.6, null],
  ]);
  const jSign = t > jS && t < jE ? strokeHand(t, [975, 308], 70, 1.6) : null;
  const nHand = arm(t, restHand("N", 1400, true), [
    [0, null],
    [nPrep - 0.2, null],
    [nPrep + 0.4, [pot[0] + 14, pot[1] - 10]],
    [nPrep + 0.9, [1272, 312]],
    [nS, [1272, 312]],
    [nE, [1195, 306]],
    [nE + 0.6, null],
  ]);
  const nSign = t > nS && t < nE ? strokeHand(t, [1228, 308], 70, 1.6) : null;
  const stepBack = ramp(t, tBoth - 0.6, tBoth + 0.8);
  return {
    bg: "bazaar",
    pal: PAL.ending,
    bgProps: { openShutter: true, dusk: true },
    cam: cutCam(c, [
      [0, [1060, 470, 1.25], [1070, 462, 1.32]],
      [tJ - 0.4, [800, 440, 1.9], [805, 436, 2.0]],
      [tT - 0.3, [600, 440, 2.0], [605, 436, 2.1]],
      [tDip, [1100, 420, 1.7], [1100, 416, 1.78]],
      [tCorner, [960, 300, 3.2], [962, 302, 3.3]],
      [nPrep, [1220, 300, 3.0], [1225, 302, 3.1]],
      [tBoth, [1100, 300, 2.14], [1030, 370, 1.5]],
      [tFeel, [1060, 420, 1.5], [1060, 440, 1.3]],
    ]),
    bgFront: (
      <>
        <SignboardV2
          x={mountX()}
          y={SIGN_MOUNT_POS[1]}
          s={0.92}
          subLineScale={1.08}
          signatures={sig}
        />
        <BazaarLife g={g} density={1} />
      </>
    ),
    actors: [
      live(
        {
          id: "J",
          x: 775 - 40 * stepBack,
          flip: false,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tT, "smile"],
            [tDip, "thinking"],
            [jE, "smile"],
          ]),
          ...lookSwitch(t, [
            [0, L("J", 775, sg())],
            [tJ - 0.3, L("J", 775, [570, 330])],
            [tT + 2.8, L("J", 775, pot)],
            [tCorner - 0.4, L("J", 775, [975, 306])],
            [nS - 0.4, L("J", 775, [1228, 306])],
            [tBoth, L("J", 760, sg())],
            [tFeel + 2.4, L("J", 760, [1440, 330])],
          ]),
          tilt: -4 + nods(t, [tT + 1.0, tBoth + 1.6], 4),
          hf: jSign ?? jHand,
          brush: true,
          brushPaint: "#d9e8c5",
          z: "front",
        },
        t,
        1,
      ),
      live(
        {
          id: "N",
          x: 1430 + 40 * stepBack,
          flip: true,
          ...ex<Expr>(t, [
            [0, "smile"],
            [nPrep, "thinking"],
            [nE, "smile"],
          ]),
          ...lookSwitch(t, [
            [0, L("N", 1430, sg())],
            [tJ, L("N", 1430, [800, 330])],
            [tT, L("N", 1430, [570, 330])],
            [jS - 0.4, L("N", 1430, [975, 306])],
            [nPrep, L("N", 1430, [1228, 306])],
            [tBoth, L("N", 1460, sg())],
            [tFeel + 2.6, L("N", 1460, [760, 330])],
          ]),
          tilt: -4,
          hf: nSign ?? nHand,
          hr: [pot[0] + 30, pot[1] + 8],
          brush: true,
          brushPaint: "#d9e8c5",
          z: "front",
        },
        t,
        8,
      ),
      live(
        {
          id: "T",
          x: 570,
          flip: false,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tT - 0.4, "smile"],
          ]),
          ...lookSwitch(t, [
            [0, L("T", 570, sg())],
            [tJ, L("T", 570, [800, 330])],
            [tDip, L("T", 570, sg())],
          ]),
          tilt: nod(t, tT - 0.2, 5) + laugh(t, tBoth + 0.4, 1.4, 1.6),
          notebook: true,
        },
        t,
        6,
      ),
    ],
    props: (
      <>
        <PaintPotsAndTools x={pot[0] + 22} y={pot[1] + 22} s={0.42} openPot />
      </>
    ),
  };
};

/* SH39 — Days later: Nabil brings a new design; Jalal reviews it (“হুম…”); both laugh → hanging Jalal's own new board, tagline lettered */
export const sh39 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tPaper = c.T(351, 0);
  const tTake = c.T(355, 0);
  const tJ1 = c.T(357, 1);
  const tJ2 = c.T(357, 2);
  const tJ3 = c.T(357, 3);
  const tNlaugh = c.T(359, 0);
  const tJlaugh = c.T(361, 0);
  const tHang = c.T(363, 0) - 0.3;
  const tOld = c.T(365, 0);
  const tNow = c.T(367, 0);
  const tTag = c.T(367, 2);
  if (t < tHang) {
    const nw = walkKeys(t, [
      [0, 200],
      [0.4, 200],
      [3.6, 980],
      [99, 980],
    ]);
    const jHas = t > tTake + 0.5;
    const tip = clamp((t - tJ3 - 0.2) / 1.4);
    return {
      bg: "workshop",
      pal: PAL.ending,
      worktable: true,
      cam: cutCam(c, [
        [0, [900, 480, 1.18], [960, 476, 1.24]],
        [tPaper, [990, 470, 1.9], [1000, 466, 2.0]],
        [tTake, [1300, 460, 2.1], [1300, 456, 2.2]],
        [tJ2, [1220, 510, 2.3], [1230, 506, 2.4]],
        [tNlaugh, [1170, 455, 1.7], [1180, 450, 1.8]],
      ]),
      bgFront: <DoorwayLife g={g} sid="sh39" />,
      actors: [
        live(
          {
            id: "N",
            x: nw.x,
            walk: nw.walk,
            walkBlend: nw.walkBlend,
            flip: false,
            ...ex<Expr>(t, [
              [0, "smile"],
              [tJ1, "soft"],
              [tNlaugh, "smile"],
            ]),
            ...(nw.moving
              ? { look: 0.55, lookY: 0.05 }
              : lookSwitch(t, [
                  [3.6, L("N", 980, [1360, 330])],
                  [tJ2, L("N", 980, [1235, 560])],
                  [tNlaugh - 0.2, L("N", 980, [1360, 330])],
                ])),
            tilt: laugh(t, tNlaugh, 1.6, 2.4) + nods(t, [tJ3 + 1.6], 4),
            paper: !jHas,
            hf:
              !jHas && t > tPaper
                ? arm(t, restHand("N", 980, false), [
                    [tPaper, null],
                    [tPaper + 0.6, [1060, 570]],
                    [tTake, [1060, 570]],
                    [tTake + 0.5, [1150, 540]],
                  ])
                : null,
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
              [0, "soft"],
              [tTake, "thinking"],
              [tJlaugh - 0.3, "smile"],
            ]),
            ...lookSwitch(t, [
              [0, L("J", 1360, [1250, WT])],
              [1.4, L("J", 1360, [nw.x, 330])],
              [tTake + 0.4, L("J", 1360, [1235, 545])],
              [tNlaugh, L("J", 1360, [980, 330])],
            ]),
            lean: jHas ? 5 : 1,
            tilt: (jHas ? 4 : 0) + nod(t, tJ1, 5) + laugh(t, tJlaugh, 1.6, 2.4),
            paper: jHas,
            hf: arm(t, restHand("J", 1360, true), [
              [0, wipeHand(t, [1250, WT - 10], 30, 1.4)],
              [1.6, [1250, WT - 10]],
              [tTake - 0.2, [1250, WT - 10]],
              [tTake + 0.5, [1160, 540]],
              [99, [1235, 548]],
            ]),
            hr: arm(t, restHand("J", 1360, true, true), [
              [0, null],
              [tJ2 - 0.1, null],
              [tJ2 + 0.4, [1200, 540]], // points at the gap
              [tJ3, [1250, 540]],
              [
                tJ3 + 0.2,
                [1210 + tip * 50, 520 - Math.sin(tip * Math.PI) * 30],
              ], // draws the curve
              [tJ3 + 1.8, [1260, 520]],
              [tJ3 + 2.3, null],
            ]),
            brush: false,
          },
          t,
          1,
        ),
      ],
      props: (
        <>
          <JalalShopBoard x={1375} y={WT - 26} s={0.58} />
          <PaintPotsAndTools x={1545} y={WT - 4} />
        </>
      ),
    };
  }
  // Hanging Jalal's own new board at his shop, then lettering the sub-line
  const liftP = clamp((t - tHang - 0.4) / 3.2);
  const boardY = lerp(330, SIGN_MOUNT_POS[1], bounceOut(liftP));
  const lifting = liftP < 1;
  const tag = ramp(t, tTag - 1.9, c.E(367, 2) + 0.2, (x) => x);
  const painting = t > tTag - 2.2 && t < c.E(367, 2) + 0.4;
  const liftEnd = tHang + 3.6;
  const jw = walkKeys(t, [
    [0, 760],
    [Math.max(liftEnd + 0.4, tTag - 4.2), 760],
    [Math.max(liftEnd + 2.0, tTag - 2.6), 900],
    [99, 900],
  ]);
  return {
    bg: "bazaar",
    pal: PAL.ending,
    bgProps: { openShutter: false },
    cam: cutCam(c, [
      [0, [1100, 380, 1.5], [1100, 370, 1.58]],
      [tOld, [1100, 300, 1.9], [1100, 296, 2.0]],
      [tNow, [1110, 300, 2.25], [1110, 296, 2.32]],
      [tTag + 1.2, [1100, 350, 1.8], [1100, 340, 1.9]],
    ]),
    bgFront: (
      <JalalShopBoard
        x={mountX()}
        y={boardY}
        s={1.08}
        upgraded
        tagline={t < tNow ? 0 : tag}
      />
    ),
    mid: <BazaarLife g={g} density={1} />,
    actors: [
      live(
        {
          id: "J",
          x: jw.x,
          walk: jw.walk,
          walkBlend: jw.walkBlend,
          flip: false,
          expr: "smile",
          ...(jw.moving
            ? { look: 0.4, lookY: -0.1 }
            : painting
              ? L("J", jw.x, [1100, 270])
              : L("J", jw.x, [1100, boardY])),
          tilt: -6,
          hf: lifting
            ? [912, boardY + 48]
            : painting
              ? strokeHand(t, [1100 - 40 + tag * 80, 282], 40, 1.4)
              : null,
          hr: lifting ? [902, boardY + 12] : null,
          brush: !lifting,
          brushPaint: "#e8f2f5",
          z: "front",
        },
        t,
        1,
      ),
      live(
        {
          id: "N",
          x: 1440,
          flip: true,
          expr: "smile",
          ...(painting
            ? L("N", 1440, [1100 - 40 + tag * 80, 282])
            : L("N", 1440, [1100, boardY])),
          tilt: -6 + nod(t, c.E(367, 2) + 0.3, 5),
          hf: lifting ? [1288, boardY + 48] : null,
          hr: lifting ? [1298, boardY + 12] : null,
          z: "front",
        },
        t,
        8,
      ),
    ],
  };
};

/* SH40 — Finale (echo of SH01): Jalal crosses the road and reads his clear sign; a passer stops and goes in; slow pull-back */
export const sh40 = (c: Ctx): SceneOut => {
  const { t, g } = c;
  const tClear = c.T(371, 0);
  const tLong = c.T(373, 0);
  const tPlace = c.T(373, 2);
  const tChange = c.T(375, 0);
  const tYou = c.T(377, 0);
  const tTime = c.T(379, 0);
  const tLast = c.T(379, 3);
  const jw = walkKeys(t, [
    [0, 1000],
    [2.5, 640],
    [99, 640],
  ]);
  const nw = walkKeys(t, [
    [0, 1100],
    [tChange, 1100],
    [tChange + 2.2, 770],
    [99, 770],
  ]);
  const nVisible = t > tChange - 0.4;
  return {
    bg: "bazaar",
    pal: PAL.ending,
    bgProps: { openShutter: false },
    cam: cutCam(c, [
      [0, [960, 470, 1.25], [900, 470, 1.3]],
      [tClear, [1010, 305, 2.0], [1015, 300, 2.1]],
      [tLong, [640, 420, 2.5], [640, 426, 2.75]],
      [tChange, [760, 450, 1.7], [780, 446, 1.6]],
      [tYou, [960, 500, 1.25], [960, 520, 1.08]],
      [tTime, [960, 520, 1.08], [960, 540, 1.0]],
    ]),
    bgFront: (
      <>
        <JalalShopBoard x={mountX()} y={SIGN_MOUNT_POS[1]} s={1.08} upgraded />(
        <>
          <BazaarLife g={g} density={2} />
          <Passer
            t={t}
            g={g}
            id="X1"
            keys={[
              [0, -240],
              [tYou - 1.0, -240],
              [tYou + 2.4, 1250],
              [tYou + 4.0, 1250],
              [tYou + 5.6, 1110],
            ]}
            y={905}
            scale={0.94}
            seed={71}
            extra={{
              lookY: t > tYou + 2.4 && t < tYou + 4.0 ? -0.65 : 0,
              tilt:
                t > tYou + 2.4 && t < tYou + 4.0
                  ? -6 + nod(t, tYou + 3.2, 5)
                  : 0,
              op: t > tYou + 5.0 ? clamp(1 - (t - tYou - 5.0) / 0.6) : 1,
            }}
          />
        </>
        )
      </>
    ),
    actors: [
      ...(nVisible
        ? [
            live(
              {
                id: "N" as const,
                x: nw.x,
                walk: nw.walk,
                walkBlend: nw.walkBlend,
                flip: true,
                expr: "smile" as Expr,
                op: clamp((t - tChange + 0.4) / 0.4),
                ...(nw.moving
                  ? { look: -0.5, lookY: 0.05 }
                  : lookSwitch(t, [
                      [tChange + 2.2, L("N", 770, [640, 330])],
                      [tChange + 3.6, L("N", 770, sg())],
                    ])),
                paper: true,
              },
              t,
              8,
              nw.moving ? 0.2 : 1,
            ),
          ]
        : []),
      live(
        {
          id: "J",
          x: jw.x,
          walk: jw.walk,
          walkBlend: jw.walkBlend,
          flip: jw.moving ? true : false,
          ...ex<Expr>(t, [
            [0, "soft"],
            [tLong, "smile"],
          ]),
          ...(jw.moving
            ? { look: -0.4, lookY: 0.05 }
            : lookSwitch(t, [
                [2.9, L("J", 640, sg())],
                [tChange + 2.4, L("J", 640, [770, 330])],
                [tChange + 3.8, L("J", 640, sg())],
                [tYou + 2.6, L("J", 640, [1250, 400])],
                [tTime, L("J", 640, sg())],
              ])),
          lean: sigh(t, tLong + 0.4, -3, 2.4),
          tilt:
            -5 +
            nods(t, [tPlace + 0.8, tChange + 2.8, tYou + 3.4, tLast + 1.0], 4),
          brush: true,
          brushPaint: "#ffe054",
          z: "front",
        },
        t,
        1,
        jw.moving ? 0.2 : 1,
      ),
    ],
  };
};

void shake;
void pointTo;
