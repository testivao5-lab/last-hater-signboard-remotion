import { PAL } from '../art/palette';
import {
  SignboardV1,
  SignboardV2,
  LayoutPaperSheet,
  PaintPotsAndTools,
  BookStack,
  TeaGlass,
} from '../art/Props';
import { clamp, easeInOut, lerp, sway } from '../lib/anim';
import { Ctx, SceneOut, SIGN_MOUNT_POS, WORKTABLE_Y, jalalPaint, walkTo } from './kit';

/* SH15 — Nabil folds paper & exits workshop calmly; Jalal watches then turns back to board */
export const sh15 = (c: Ctx): SceneOut => {
  const { t, d } = c;
  const exitT = Math.max(5.5, d - 5.5);
  const wN = walkTo(t, 980, 260, exitT, exitT + 4.2);
  const leaving = t >= exitT;
  return {
    bg: 'workshop',
    pal: PAL.morning,
    worktable: true,
    cam: c.cam([
      { d: exitT, a: [1150, 450, 1.72], b: [1135, 445, 1.8] },
      { d: 99, a: [940, 480, 1.32], b: [880, 480, 1.25] },
    ]),
    actors: [
      {
        id: 'N',
        x: wN.x,
        walk: wN.walk,
        walkBlend: wN.blend,
        flip: leaving,
        expr: 'soft',
        look: leaving ? -0.8 : 0.65,
        paper: true,
        op: wN.x < 340 ? clamp((wN.x - 260) / 80) : 1,
        z: 'front',
      },
      {
        id: 'J',
        x: 1380,
        flip: true,
        expr: leaving ? 'thinking' : 'stern',
        lean: leaving ? 6 : 2,
        look: leaving ? -0.8 : -0.6,
        lookY: leaving ? 0.1 : 0.05,
        hf: [1295, WORKTABLE_Y - 12],
        brush: true,
      },
    ],
    props: (
      <>
        {!leaving && <LayoutPaperSheet x={1125} y={WORKTABLE_Y - 18} s={0.58} showGuides />}
        <SignboardV1 x={1355} y={WORKTABLE_Y - 22} s={0.46} ropes={false} paintProgress={0.9} />
        <PaintPotsAndTools x={1540} y={WORKTABLE_Y - 4} />
      </>
    ),
  };
};

/* SH16 — Jalal sits with brush adding more leaf detail to Board V1 while spacing stays cramped */
export const sh16 = (c: Ctx): SceneOut => {
  const { t } = c;
  const p = jalalPaint(t, { expr: 'thinking' }, false, '#7bd164');
  return {
    bg: 'workshop',
    pal: PAL.morning,
    worktable: true,
    cam: c.cam([
      { d: 4.8, a: [1315, 575, 2.75], b: [1335, 570, 2.9] },
      { d: 99, a: [1320, 465, 1.95], b: [1340, 455, 2.1] },
    ]),
    actors: [p],
    props: (
      <>
        <SignboardV1 x={1315} y={WORKTABLE_Y - 24} s={0.55} ropes={false} paintProgress={1} />
        <PaintPotsAndTools x={1530} y={WORKTABLE_Y - 4} />
      </>
    ),
  };
};

/* SH17 — Two schoolchildren arrive in front of Tania's bookshop and squint at Board V1 */
export const sh17 = (c: Ctx): SceneOut => {
  const { t } = c;
  const w1 = walkTo(t, 360, 860, 0, 4.2);
  const w2 = walkTo(t, 260, 760, 0, 4.4);
  const stopped = t >= 4.2;
  return {
    bg: 'bazaar',
    pal: PAL.day,
    bgProps: { openShutter: true },
    cam: c.cam([
      { d: 4.5, a: [880, 520, 1.25], b: [920, 505, 1.38] },
      { d: 99, a: [860, 520, 1.85], b: [880, 510, 1.95] },
    ]),
    actors: [
      {
        id: 'K2',
        x: w2.x,
        walk: w2.walk,
        walkBlend: w2.blend,
        flip: false,
        expr: stopped ? 'surprised' : 'neutral',
        look: 0.55,
        lookY: stopped ? -0.75 : 0,
        tilt: stopped ? -9 : 0,
      },
      {
        id: 'K1',
        x: w1.x,
        walk: w1.walk,
        walkBlend: w1.blend,
        flip: false,
        expr: stopped ? 'thinking' : 'neutral',
        look: 0.6,
        lookY: stopped ? -0.8 : 0,
        tilt: stopped ? -11 : 0,
        hf: stopped && t > 5.2 ? [910, 575] : null,
        z: 'front',
      },
      {
        id: 'J',
        x: 1220,
        flip: true,
        expr: 'smile',
        look: -0.7,
        lookY: 0.25,
      },
    ],
    props: <SignboardV1 x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={0.92} />,
  };
};

/* SH18 — Child asks: “চাচা, আপনি কি গাছের দোকান দিছেন?” -> Jalal's smile freezes */
export const sh18 = (c: Ctx): SceneOut => {
  const { t } = c;
  const punchlineT = 5.2;
  return {
    bg: 'bazaar',
    pal: PAL.day,
    bgProps: { openShutter: true },
    cam: c.cam([
      { d: punchlineT, a: [920, 535, 2.05], b: [935, 530, 2.18] },
      { d: 99, a: [1135, 435, 2.25], b: [1145, 425, 2.4] },
    ]),
    actors: [
      {
        id: 'K2',
        x: 775,
        flip: false,
        expr: 'thinking',
        look: 0.65,
        lookY: -0.65,
        tilt: -7,
      },
      {
        id: 'K1',
        x: 895,
        flip: false,
        expr: 'surprised',
        look: 0.7,
        lookY: t < 3.5 ? -0.75 : -0.25,
        tilt: -6,
        hf: [955, 520],
        z: 'front',
      },
      {
        id: 'J',
        x: 1150,
        flip: true,
        expr: t > punchlineT ? 'sad' : 'smile',
        lean: t > punchlineT ? 6 : 2,
        look: t > punchlineT + 2.5 ? -0.2 : -0.75,
        lookY: t > punchlineT + 2.5 ? -0.7 : 0.35,
        tilt: t > punchlineT + 2.5 ? -6 : 4,
        z: 'front',
      },
    ],
    props: <SignboardV1 x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={0.92} />,
  };
};

/* SH19 — Child POV: leaves clear, name illegible -> Jalal's hand touches & retreats from board */
export const sh19 = (c: Ctx): SceneOut => {
  const { t } = c;
  const handRetreat = easeInOut(clamp((t - 6.5) / 4.5));
  return {
    bg: 'bazaar',
    pal: PAL.day,
    bgProps: { openShutter: true },
    cam: c.cam([
      { d: 6.2, a: [1100, 242, 2.55], b: [1100, 242, 2.75] },
      { d: 99, a: [1080, 415, 2.2], b: [1090, 425, 2.35] },
    ]),
    actors: [
      {
        id: 'K1',
        x: 890,
        flip: false,
        expr: 'neutral',
        look: 0.65,
        lookY: -0.65,
        hf: t < 5.5 ? [950, 535] : null,
      },
      {
        id: 'J',
        x: 1090,
        flip: true,
        expr: 'sad',
        lean: 7,
        tilt: 7,
        look: -0.35,
        lookY: 0.45,
        hf: [lerp(1085, 1045, handRetreat), lerp(340, 540, handRetreat)],
        z: 'front',
      },
    ],
    props: (
      <SignboardV1
        x={SIGN_MOUNT_POS[0]}
        y={SIGN_MOUNT_POS[1]}
        s={0.92}
        distanceBlur={t < 6.2 ? 0.65 : 0.1}
      />
    ),
  };
};

/* SH20 — Late afternoon: Tania arranges books & politely asks “বোর্ডটা কি আরেকবার ঠিক করা যায়?” */
export const sh20 = (c: Ctx): SceneOut => {
  const { t } = c;
  return {
    bg: 'bazaar',
    pal: PAL.afternoon,
    bgProps: { openShutter: true, dusk: true },
    cam: c.cam([
      { d: 7.5, a: [1040, 465, 1.65], b: [1055, 455, 1.78] },
      { d: 99, a: [1045, 440, 1.95], b: [1055, 435, 2.08] },
    ]),
    actors: [
      {
        id: 'T',
        x: 940,
        flip: false,
        expr: 'worried',
        look: 0.65,
        lookY: t > 4.5 && t < 8.5 ? -0.55 : 0.05,
        hf: [1010, 585 + sway(t, 6, 2.4)],
        notebook: true,
        z: 'front',
      },
      {
        id: 'J',
        x: 1185,
        flip: true,
        expr: 'sad',
        lean: 8,
        tilt: 6,
        look: -0.6,
        lookY: t > 5.0 ? 0.45 : 0.05,
        z: 'front',
      },
    ],
    props: (
      <>
        <SignboardV1 x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={0.92} />
        <BookStack x={1035} y={638} s={1.05} />
      </>
    ),
  };
};

/* SH21 — Jalal reacts: “তাইলে নাবিলের মেশিনের ছাপা বোর্ড লাগাও...” -> Tania's gentle wisdom -> Nabil watching */
export const sh21 = (c: Ctx): SceneOut => {
  const { t, d } = c;
  const stepBack = easeInOut(clamp(t / 2.2));
  const endBeat = t > d - 6.5;
  return {
    bg: 'bazaar',
    pal: PAL.afternoon,
    bgProps: { openShutter: true, dusk: true },
    cam: c.cam([
      { d: 6.5, a: [1140, 435, 2.15], b: [1155, 430, 2.28] },
      { d: Math.max(4, d - 13), a: [980, 445, 1.95], b: [995, 440, 2.05] },
      { d: 99, a: [820, 485, 1.38], b: [760, 480, 1.48] },
    ]),
    actors: [
      // Nabil standing quietly near the road corner observing Board V1 in the final beat
      ...(endBeat
        ? [
            {
              id: 'N' as const,
              x: 520,
              flip: false,
              expr: 'thinking' as const,
              look: 0.75,
              lookY: -0.6,
              tilt: -6,
              paper: true,
            },
          ]
        : []),
      {
        id: 'T',
        x: 940,
        flip: false,
        expr: t < 6.5 ? 'surprised' : 'soft',
        look: 0.65,
        lookY: 0.05,
        hf: [1015, 580],
        notebook: true,
      },
      {
        id: 'J',
        x: lerp(1185, 1235, stepBack),
        flip: true,
        expr: t < 6.5 ? 'bitter' : 'thinking',
        lean: t < 6.5 ? -2 : 5,
        look: endBeat ? -0.85 : -0.65,
        lookY: t < 4.5 ? -0.45 : 0.1,
        hf: t < 4.8 ? [1125, 420] : null,
        z: 'front',
      },
    ],
    props: (
      <>
        <SignboardV1 x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={0.92} />
        <BookStack x={1035} y={638} s={1.05} />
      </>
    ),
  };
};

/* SH22 — Night Courtyard: Jalal sits alone on low bench & picks up his old paintbrush */
export const sh22 = (c: Ctx): SceneOut => {
  const { t } = c;
  const pickT = clamp((t - 4.5) / 3.2);
  const handY = lerp(775, 585, easeInOut(pickT));
  return {
    bg: 'courtyard',
    pal: PAL.night,
    cam: c.cam([
      { d: 99, a: [880, 540, 1.22], b: [820, 515, 1.58] },
    ]),
    actors: [
      {
        id: 'J',
        x: 780,
        y: 865,
        sit: 55,
        flip: false,
        expr: 'sad',
        lean: 9,
        tilt: t < 3.8 ? -8 : 8,
        look: 0.3,
        lookY: t < 3.8 ? -0.6 : 0.65,
        hf: [835, handY],
        brush: true,
        brushPaint: '#265c3a',
        z: 'front',
      },
    ],
  };
};

/* SH23 — Macro on old paintbrush in Jalal's fingers -> warm memory fragments -> night question */
export const sh23 = (c: Ctx): SceneOut => {
  const { t, d } = c;
  const inMemory = t > 5.5 && t < d - 6.5;
  if (inMemory) {
    const p = jalalPaint(t, { expr: 'smile', lean: 6 }, false, '#ffe054');
    return {
      bg: 'workshop',
      pal: PAL.memory,
      worktable: true,
      cam: c.cam([
        { d: 99, a: [1310, 480, 1.95], b: [1335, 470, 2.15] },
      ]),
      actors: [p],
      props: (
        <>
          <PaintPotsAndTools x={1520} y={WORKTABLE_Y - 4} />
          <TeaGlass x={1155} y={WORKTABLE_Y - 6} steam={1} />
        </>
      ),
    };
  }
  return {
    bg: 'courtyard',
    pal: PAL.night,
    cam: c.cam([
      { d: 5.5, a: [805, 535, 2.45], b: [815, 525, 2.65] },
      { d: 99, a: [795, 495, 2.15], b: [785, 485, 2.3] },
    ]),
    actors: [
      {
        id: 'J',
        x: 780,
        y: 865,
        sit: 55,
        flip: false,
        expr: 'sad',
        lean: 8,
        tilt: 7,
        look: 0.35,
        lookY: 0.55,
        hf: [840, 575 + sway(t, 4, 3.2)],
        brush: true,
        brushPaint: '#265c3a',
        z: 'front',
      },
    ],
  };
};

/* SH24 — Next morning: Nabil arrives at workshop doorway; Jalal invites him in without defensiveness */
export const sh24 = (c: Ctx): SceneOut => {
  const { t } = c;
  const wN = walkTo(t, 340, 960, 0.5, 4.5);
  return {
    bg: 'workshop',
    pal: PAL.morning,
    worktable: true,
    cam: c.cam([
      { d: 99, a: [980, 475, 1.38], b: [1120, 460, 1.65] },
    ]),
    actors: [
      {
        id: 'N',
        x: wN.x,
        walk: wN.walk,
        walkBlend: wN.blend,
        flip: false,
        expr: 'soft',
        look: 0.65,
        paper: true,
        z: 'front',
      },
      {
        id: 'J',
        x: 1360,
        flip: true,
        expr: 'soft',
        lean: 2,
        look: -0.65,
        lookY: 0.05,
        hf: t > 3.5 ? [1240, 520] : [1290, WORKTABLE_Y - 12],
        brush: true,
      },
    ],
    props: <PaintPotsAndTools x={1520} y={WORKTABLE_Y - 4} />,
  };
};

/* SH25 — Nabil shows letter spacing & hierarchy on layout paper; Jalal leans in and nods */
export const sh25 = (c: Ctx): SceneOut => {
  const { t } = c;
  const gapPointX = 1145 + sway(t, 22, 2.1);
  return {
    bg: 'workshop',
    pal: PAL.morning,
    worktable: true,
    cam: c.cam([
      { d: 6.0, a: [1165, 580, 2.75], b: [1180, 570, 2.95] },
      { d: 99, a: [1185, 455, 1.88], b: [1200, 450, 1.98] },
    ]),
    actors: [
      {
        id: 'N',
        x: 980,
        flip: false,
        expr: 'smile',
        lean: 9,
        look: 0.6,
        lookY: 0.65,
        hf: [gapPointX, WORKTABLE_Y - 16],
        z: 'front',
      },
      {
        id: 'J',
        x: 1360,
        flip: true,
        expr: 'thinking',
        lean: 10,
        tilt: 6 + Math.sin(t * 2.2) * 2.5,
        look: -0.55,
        lookY: 0.68,
        hf: [1290, WORKTABLE_Y - 12],
        brush: true,
      },
    ],
    props: (
      <>
        <LayoutPaperSheet x={1155} y={WORKTABLE_Y - 18} s={0.7} showGuides />
        <PaintPotsAndTools x={1520} y={WORKTABLE_Y - 4} />
      </>
    ),
  };
};

/* SH26 — Jalal hands brush to Nabil to paint a leaf tip -> “আলুর বস্তা হইয়া যাইব!” -> both laugh */
export const sh26 = (c: Ctx): SceneOut => {
  const { t } = c;
  const handoffDone = t > 5.2;
  const blobbed = t > 9.5;
  return {
    bg: 'workshop',
    pal: PAL.morning,
    worktable: true,
    cam: c.cam([
      { d: 5.5, a: [1180, 460, 1.85], b: [1190, 455, 1.98] },
      { d: 5.5, a: [1175, 565, 2.65], b: [1185, 560, 2.8] },
      { d: 99, a: [1180, 445, 1.82], b: [1180, 440, 1.92] },
    ]),
    actors: [
      {
        id: 'N',
        x: 990,
        flip: false,
        expr: blobbed ? 'smile' : 'thinking',
        lean: handoffDone && !blobbed ? 12 : 3,
        look: blobbed ? 0.65 : 0.55,
        lookY: handoffDone && !blobbed ? 0.72 : 0.1,
        hf: handoffDone ? [1155 + sway(t, 10, 1.4), WORKTABLE_Y - 18] : [1080, 540],
        brush: handoffDone,
        brushPaint: '#2e7045',
        z: 'front',
      },
      {
        id: 'J',
        x: 1360,
        flip: true,
        expr: blobbed ? 'smile' : 'soft',
        lean: 4,
        tilt: blobbed ? -3 + Math.sin(t * 5) * 2 : 3,
        look: -0.6,
        lookY: handoffDone && !blobbed ? 0.65 : 0.08,
        hf: !handoffDone ? [1140, 535] : [1260, 520],
        brush: !handoffDone,
        brushPaint: '#2e7045',
      },
    ],
    props: (
      <>
        <LayoutPaperSheet
          x={1160}
          y={WORKTABLE_Y - 18}
          s={0.68}
          showGuides
          potatoLeafBlob={blobbed}
        />
        <PaintPotsAndTools x={1520} y={WORKTABLE_Y - 4} openPot />
      </>
    ),
  };
};

/* SH27 — Collaborative setup: Nabil holds ruler & measures layout; Jalal marks chalk grid on Board V2 */
export const sh27 = (c: Ctx): SceneOut => {
  const { t } = c;
  return {
    bg: 'workshop',
    pal: PAL.morning,
    worktable: true,
    cam: c.cam([
      { d: 5.5, a: [1220, 480, 1.58], b: [1240, 470, 1.72] },
      { d: 99, a: [1260, 560, 2.35], b: [1275, 555, 2.5] },
    ]),
    actors: [
      {
        id: 'N',
        x: 1010,
        flip: false,
        expr: 'soft',
        lean: 8,
        look: 0.6,
        lookY: 0.65,
        hf: [1175, WORKTABLE_Y - 22],
        ruler: true,
        z: 'front',
      },
      {
        id: 'J',
        x: 1410,
        flip: true,
        expr: 'neutral',
        lean: 10,
        look: -0.55,
        lookY: 0.7,
        hf: [1285 + sway(t, 36, 2.2), WORKTABLE_Y - 24],
        brush: true,
        brushPaint: '#ffe054',
      },
    ],
    props: (
      <>
        <SignboardV2
          x={1265}
          y={WORKTABLE_Y - 26}
          s={0.56}
          ropes={false}
          paintProgress={0.12}
          showChalkGuides
        />
        <PaintPotsAndTools x={1555} y={WORKTABLE_Y - 4} />
      </>
    ),
  };
};
