import { PAL } from '../art/palette';
import {
  SignboardV1,
  JalalShopBoard,
  LayoutPaperSheet,
  PaintPotsAndTools,
  TeaGlass,
  DigitalFlexBanner,
} from '../art/Props';
import { clamp, easeInOut, easeOut, kf2, lerp, sway } from '../lib/anim';
import { Ctx, SceneOut, SIGN_MOUNT_POS, WORKTABLE_Y, jalalPaint, walkTo } from './kit';

/* SH01 — Dawn market establishing wide -> slow push-in to PataGhor Board V1 */
export const sh01 = (c: Ctx): SceneOut => {
  const { t } = c;
  const vendorWipe = sway(t, 28, 1.8);
  return {
    bg: 'bazaar',
    pal: PAL.dawn,
    bgProps: { openShutter: false },
    cam: c.cam([
      { d: 99, a: [960, 520, 1.04], b: [1040, 445, 1.38] },
    ]),
    actors: [
      // Tea-stall vendor wiping bench in background left
      {
        id: 'V',
        x: 240,
        y: 660,
        scale: 0.62,
        expr: 'neutral',
        lean: 10,
        look: 0.4,
         lookY: 0.5,
        hf: [275 + vendorWipe, 595],
      },
      // Jalal Chacha standing before the bookshop looking up at his newly painted Board V1
      {
        id: 'J',
        x: 920,
        expr: 'smile',
        look: 0.45,
        lookY: -0.75,
        tilt: -7,
        brush: true,
        brushPaint: '#ffe054',
        z: 'front',
      },
    ],
    props: (
      <>
        <SignboardV1 x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={0.92} />
      </>
    ),
  };
};

/* SH02 — Macro insert on Board V1: final wet yellow stroke, wood grain, leaf motif, cramped spacing */
export const sh02 = (c: Ctx): SceneOut => {
  const { t } = c;
  const handPos = kf2(t, [
    [0, [1120, 265]],
    [2.8, [1175, 262]],
    [5.2, [1040, 420]],
    [10, [960, 520]],
  ]);
  return {
    bg: 'bazaar',
    pal: PAL.dawn,
    bgProps: { openShutter: false },
    cam: c.cam([
      { d: 5.5, a: [1090, 250, 2.85], b: [1115, 252, 3.05] },
      { d: 99, a: [1030, 355, 1.85], b: [1020, 360, 1.75] },
    ]),
    actors: [
      {
        id: 'J',
        x: 940,
        expr: 'smile',
        look: 0.5,
        lookY: -0.7,
        tilt: -6,
        hf: t < 5.4 ? handPos : null,
        brush: true,
        brushPaint: '#ffe054',
        z: 'front',
      },
    ],
    props: <SignboardV1 x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={0.95} paintProgress={clamp(0.75 + t * 0.08, 0, 1)} />,
  };
};

/* SH03 — Passerby stops and asks “চাচা, এইখানে কী দোকান হইব?” */
export const sh03 = (c: Ctx): SceneOut => {
  const { t } = c;
  const w = walkTo(t, 420, 740, 0, 3.2);
  const stopped = t >= 3.2;
  return {
    bg: 'bazaar',
    pal: PAL.dawn,
    bgProps: { openShutter: false },
    cam: c.cam([
      { d: 4.2, a: [860, 480, 1.35], b: [900, 465, 1.48] },
      { d: 99, a: [880, 430, 1.72], b: [895, 420, 1.82] },
    ]),
    actors: [
      {
        id: 'P',
        x: w.x,
        walk: w.walk,
        walkBlend: w.blend,
        flip: false,
        expr: stopped ? 'thinking' : 'neutral',
        look: stopped ? 0.65 : 0.4,
        lookY: stopped ? -0.65 : 0,
        tilt: stopped ? -8 : 0,
        hf: stopped && t > 3.6 && t < 7.2 ? [815, 460] : null,
      },
      {
        id: 'J',
        x: 1020,
        flip: true,
        expr: 'smile',
        lean: -2,
        look: stopped ? -0.6 : -0.3,
        lookY: t > 7.2 ? -0.55 : -0.05,
        hf: t > 7.2 ? [955, 440] : null,
        brush: true,
        z: 'front',
      },
    ],
    props: <SignboardV1 x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={0.92} />,
  };
};

/* SH04 — Passerby POV of cramped lettering -> “পাতা তো বুঝলাম। ঘরটা কই?” -> walks away */
export const sh04 = (c: Ctx): SceneOut => {
  const { t, d } = c;
  const leaveT = Math.max(4.5, d - 4.2);
  const w = walkTo(t, 740, 1480, leaveT, leaveT + 3.8);
  const leaving = t >= leaveT;
  return {
    bg: 'bazaar',
    pal: PAL.dawn,
    bgProps: { openShutter: false },
    cam: c.cam([
      { d: 3.6, a: [1100, 242, 2.65], b: [1100, 242, 2.8] },
      { d: 4.2, a: [820, 425, 2.15], b: [835, 425, 2.22] },
      { d: 99, a: [980, 430, 2.1], b: [1010, 425, 2.25] },
    ]),
    actors: [
      {
        id: 'P',
        x: w.x,
        walk: w.walk,
        walkBlend: w.blend,
        flip: false,
        expr: 'bitter',
        look: leaving ? 0.8 : 0.55,
        lookY: leaving ? 0 : -0.5,
        tilt: leaving ? 0 : 6,
      },
      {
        id: 'J',
        x: 1020,
        flip: true,
        expr: t > 3.8 ? 'sad' : 'smile',
        lean: t > 4.2 ? 5 : 0,
        look: leaving ? 0.5 : -0.65,
        lookY: t > 5.2 ? 0.25 : -0.1,
        brush: true,
        z: 'front',
      },
    ],
    props: (
      <SignboardV1
        x={SIGN_MOUNT_POS[0]}
        y={SIGN_MOUNT_POS[1]}
        s={0.92}
        distanceBlur={t < 3.6 ? 0.55 : 0.15}
      />
    ),
  };
};

/* SH05 — Close-up on Jalal: paint-stained hand grips brush then loosens, looking up at board */
export const sh05 = (c: Ctx): SceneOut => {
  const { t } = c;
  const gripY = lerp(520, 565, easeInOut(clamp((t - 4) / 5)));
  return {
    bg: 'bazaar',
    pal: PAL.dawn,
    bgProps: { openShutter: false },
    cam: c.cam([
      { d: 6.5, a: [995, 445, 2.35], b: [990, 425, 2.55] },
      { d: 99, a: [1045, 360, 1.9], b: [1060, 335, 2.05] },
    ]),
    actors: [
      {
        id: 'J',
        x: 990,
        expr: 'sad',
        lean: lerp(2, 7, clamp(t / 8)),
        tilt: -5,
        look: 0.45,
        lookY: -0.6,
        hf: [1035, gripY],
        brush: true,
        brushPaint: '#ffe054',
        z: 'front',
      },
    ],
    props: <SignboardV1 x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={0.92} />,
  };
};

/* SH06 — Jalal's sign-painting workshop introduction (“আমার নাম জলাল। বয়স আটান্ন...”) */
export const sh06 = (c: Ctx): SceneOut => {
  const { t } = c;
  const wipeX = 1265 + sway(t, 32, 2.1);
  return {
    bg: 'workshop',
    pal: PAL.morning,
    worktable: true,
    cam: c.cam([
      { d: 7.0, a: [960, 510, 1.08], b: [1120, 495, 1.32] },
      { d: 99, a: [1310, 475, 1.75], b: [1340, 465, 1.9] },
    ]),
    actors: [
      {
        id: 'J',
        x: 1360,
        flip: true,
        expr: 'soft',
        lean: 8,
        tilt: 4,
        look: -0.4,
        lookY: 0.65,
        hf: [wipeX, WORKTABLE_Y - 12],
        hr: [1445, WORKTABLE_Y - 10],
        brush: true,
        brushPaint: '#265c3a',
      },
    ],
    props: (
      <>
        <PaintPotsAndTools x={1280} y={WORKTABLE_Y - 4} openPot />
        <JalalShopBoard x={275} y={108} s={0.72} />
      </>
    ),
  };
};

/* SH07 — Nostalgic memory montage: busy workshop, proud painting, customer offering tea glass */
export const sh07 = (c: Ctx): SceneOut => {
  const { t, d } = c;
  const third = d / 3;
  const beat = t < third ? 0 : t < third * 2 ? 1 : 2;
  const p = jalalPaint(t, { expr: 'smile', lean: 6 }, beat === 2);
  const teaX = lerp(1040, 1185, easeOut(clamp((t - third * 2) / 2.5)));

  return {
    bg: 'workshop',
    pal: PAL.memory,
    worktable: true,
    cam: c.cam([
      { d: third, a: [1160, 480, 1.45], b: [1200, 470, 1.58] },
      { d: third, a: [1340, 490, 2.05], b: [1355, 485, 2.2] },
      { d: 99, a: [1180, 470, 1.75], b: [1210, 460, 1.88] },
    ]),
    actors: [
      p,
      {
        id: 'P',
        x: 960,
        flip: false,
        expr: 'smile',
        look: 0.65,
        lookY: 0.1,
        hf: beat === 2 ? [teaX, WORKTABLE_Y - 22] : [1030, 560],
        z: 'front',
      },
    ],
    props: (
      <>
        <PaintPotsAndTools x={1510} y={WORKTABLE_Y - 4} />
        <JalalShopBoard x={1295} y={WORKTABLE_Y - 32} s={0.62} />
        {beat === 2 && <TeaGlass x={teaX + 18} y={WORKTABLE_Y - 6} steam={1} />}
      </>
    ),
  };
};

/* SH08 — Present day: phone design & printed flex roll pass by; customers don't stop at Jalal's shop */
export const sh08 = (c: Ctx): SceneOut => {
  const { t, d } = c;
  const wPass = walkTo(t, 220, 1680, 1.2, d - 1.5);
  return {
    bg: 'workshop',
    pal: PAL.day,
    worktable: true,
    cam: c.cam([
      { d: 6.5, a: [780, 500, 1.25], b: [860, 495, 1.35] },
      { d: 99, a: [1280, 465, 1.85], b: [1310, 460, 1.98] },
    ]),
    actors: [
      // Passerby / vendor carrying digital flex roll outside doorway without stopping
      {
        id: 'V',
        x: wPass.x,
        y: 860,
        scale: 0.78,
        walk: wPass.walk,
        walkBlend: wPass.blend,
        flip: false,
        expr: 'neutral',
        phone: true,
      },
      // Jalal sitting quietly watching people pass, then looking down at his blank wood board
      {
        id: 'J',
        x: 1320,
        flip: true,
        expr: 'sad',
        lean: 7,
        look: t < 6.5 ? -0.8 : -0.3,
        lookY: t < 6.5 ? 0.05 : 0.7,
        tilt: t < 6.5 ? 0 : 8,
        hf: [1260, WORKTABLE_Y - 8],
        brush: true,
      },
    ],
    props: (
      <>
        <PaintPotsAndTools x={1480} y={WORKTABLE_Y - 4} />
        {t < 7.5 && <DigitalFlexBanner x={wPass.x + 40} y={640} s={0.75} />}
      </>
    ),
  };
};

/* SH09 — Tania enters Jalal's shop carrying her notebook (“সেই কাজটাই আইছিল তানিয়ার কাছ থেইকা...”) */
export const sh09 = (c: Ctx): SceneOut => {
  const { t } = c;
  const w = walkTo(t, 320, 880, 0.3, 4.2);
  return {
    bg: 'workshop',
    pal: PAL.morning,
    worktable: true,
    cam: c.cam([
      { d: 99, a: [980, 480, 1.35], b: [1080, 465, 1.55] },
    ]),
    actors: [
      {
        id: 'T',
        x: w.x,
        walk: w.walk,
        walkBlend: w.blend,
        flip: false,
        expr: 'smile',
        look: 0.65,
        lookY: 0.05,
        notebook: true,
        hf: t > 4.2 ? [960, 540] : null,
        z: 'front',
      },
      {
        id: 'J',
        x: 1360,
        flip: true,
        expr: 'smile',
        lean: lerp(7, 1, clamp(t / 3.5)),
        look: -0.65,
        lookY: 0.05,
        hf: [1290, WORKTABLE_Y - 10],
        brush: true,
      },
    ],
    props: <PaintPotsAndTools x={1490} y={WORKTABLE_Y - 4} />,
  };
};

/* SH10 — Tania opens her notebook & shows ‘পাতাঘর’ layout, gesturing for distance readability */
export const sh10 = (c: Ctx): SceneOut => {
  const { t } = c;
  return {
    bg: 'workshop',
    pal: PAL.morning,
    worktable: true,
    cam: c.cam([
      { d: 5.5, a: [1120, 560, 2.35], b: [1140, 550, 2.5] },
      { d: 99, a: [1120, 455, 1.68], b: [1140, 450, 1.78] },
    ]),
    actors: [
      {
        id: 'T',
        x: 920,
        flip: false,
        expr: 'soft',
        look: t < 5.5 ? 0.5 : 0.7,
        lookY: t < 5.5 ? 0.55 : 0.05,
        hf: t < 6.0 ? [1075, WORKTABLE_Y - 12] : [780, 460],
        notebook: true,
        z: 'front',
      },
      {
        id: 'J',
        x: 1360,
        flip: true,
        expr: 'smile',
        lean: 4,
        look: -0.6,
        lookY: t < 5.5 ? 0.55 : 0.05,
        hf: [1280, WORKTABLE_Y - 10],
      },
    ],
    props: (
      <>
        <LayoutPaperSheet x={1140} y={WORKTABLE_Y - 14} s={0.55} showGuides={false} />
        <PaintPotsAndTools x={1490} y={WORKTABLE_Y - 4} />
      </>
    ),
  };
};

/* SH11 — Confident Jalal places blank wood board on table (“এই হাটে আমার লেখার নামডাক আছে...”) */
export const sh11 = (c: Ctx): SceneOut => {
  const { t } = c;
  return {
    bg: 'workshop',
    pal: PAL.morning,
    worktable: true,
    cam: c.cam([
      { d: 99, a: [1290, 440, 1.95], b: [1320, 425, 2.15] },
    ]),
    actors: [
      {
        id: 'T',
        x: 920,
        flip: false,
        expr: 'smile',
        look: 0.65,
        notebook: true,
        z: 'front',
      },
      {
        id: 'J',
        x: 1360,
        flip: true,
        expr: 'smile',
        lean: -3,
        tilt: -3,
        look: -0.65,
        lookY: 0,
        hf: [1230 + sway(t, 12, 2.2), 510],
        hr: [1420, WORKTABLE_Y - 14],
        brush: true,
      },
    ],
    props: (
      <>
        <SignboardV1 x={1260} y={WORKTABLE_Y - 22} s={0.48} ropes={false} paintProgress={0.15} />
        <PaintPotsAndTools x={1520} y={WORKTABLE_Y - 4} />
      </>
    ),
  };
};

/* SH12 — Nabil arrives with Tania holding layout paper & phone */
export const sh12 = (c: Ctx): SceneOut => {
  const { t } = c;
  const wN = walkTo(t, 420, 980, 0.2, 3.8);
  return {
    bg: 'workshop',
    pal: PAL.morning,
    worktable: true,
    cam: c.cam([
      { d: 99, a: [1080, 470, 1.45], b: [1140, 460, 1.62] },
    ]),
    actors: [
      {
        id: 'T',
        x: 760,
        flip: false,
        expr: 'neutral',
        look: 0.6,
        notebook: true,
      },
      {
        id: 'N',
        x: wN.x,
        walk: wN.walk,
        walkBlend: wN.blend,
        flip: false,
        expr: 'soft',
        look: 0.65,
        lookY: t > 3.8 ? 0.35 : 0.05,
        paper: true,
        hf: t > 3.8 ? [1095, WORKTABLE_Y - 18] : null,
        z: 'front',
      },
      {
        id: 'J',
        x: 1380,
        flip: true,
        expr: t > 3.8 ? 'thinking' : 'neutral',
        look: -0.65,
        lookY: t > 3.8 ? 0.45 : 0.05,
        hf: [1295, WORKTABLE_Y - 12],
        brush: true,
      },
    ],
    props: <PaintPotsAndTools x={1520} y={WORKTABLE_Y - 4} />,
  };
};

/* SH13 — Close-up on Nabil's computer layout paper: straight letters & clear spacing guides */
export const sh13 = (c: Ctx): SceneOut => {
  const { t } = c;
  const pointX = 1130 + sway(t, 26, 2.4);
  return {
    bg: 'workshop',
    pal: PAL.morning,
    worktable: true,
    cam: c.cam([
      { d: 6.5, a: [1170, 585, 2.75], b: [1185, 575, 2.95] },
      { d: 99, a: [1180, 465, 1.85], b: [1195, 455, 1.95] },
    ]),
    actors: [
      {
        id: 'N',
        x: 980,
        flip: false,
        expr: 'soft',
        lean: 8,
        look: 0.6,
        lookY: 0.65,
        hf: [pointX, WORKTABLE_Y - 16],
        z: 'front',
      },
      {
        id: 'J',
        x: 1380,
        flip: true,
        expr: 'stern',
        lean: 10,
        tilt: 6,
        look: -0.55,
        lookY: 0.7,
        hf: [1310, WORKTABLE_Y - 12],
        brush: true,
      },
    ],
    props: (
      <>
        <LayoutPaperSheet x={1155} y={WORKTABLE_Y - 18} s={0.68} showGuides />
        <PaintPotsAndTools x={1520} y={WORKTABLE_Y - 4} />
      </>
    ),
  };
};

/* SH14 — Jalal defends hand-painted calligraphy beauty (“অক্ষরের একটু সৌন্দর্য থাকতে হয়”) */
export const sh14 = (c: Ctx): SceneOut => {
  const { t } = c;
  return {
    bg: 'workshop',
    pal: PAL.morning,
    worktable: true,
    cam: c.cam([
      { d: 5.5, a: [1320, 435, 2.25], b: [1335, 430, 2.38] },
      { d: 99, a: [1150, 450, 1.75], b: [1165, 445, 1.85] },
    ]),
    actors: [
      {
        id: 'N',
        x: 980,
        flip: false,
        expr: 'soft',
        look: 0.65,
        lookY: 0.05,
        hf: [1060, WORKTABLE_Y - 14],
        z: 'front',
      },
      {
        id: 'J',
        x: 1380,
        flip: true,
        expr: 'stern',
        lean: 3,
        look: -0.65,
        lookY: 0.05,
        hf: [1240 + sway(t, 16, 1.6), 500 + sway(t, 10, 1.2)],
        brush: true,
      },
    ],
    props: (
      <>
        <LayoutPaperSheet x={1145} y={WORKTABLE_Y - 18} s={0.62} showGuides />
        <SignboardV1 x={1355} y={WORKTABLE_Y - 22} s={0.46} ropes={false} paintProgress={0.85} />
        <PaintPotsAndTools x={1540} y={WORKTABLE_Y - 4} />
      </>
    ),
  };
};
