import { PAL } from '../art/palette';
import {
  SignboardV2,
  JalalShopBoard,
  LayoutPaperSheet,
  PaintPotsAndTools,
  Rickshaw,
  BookStack,
} from '../art/Props';
import { clamp, easeInOut, easeOut, lerp, sway } from '../lib/anim';
import { Ctx, SceneOut, SIGN_MOUNT_POS, WORKTABLE_Y, jalalPaint, walkTo } from './kit';

/* SH28 — Board V2 paint-up montage: larger letters, clear spacing, collaborative dialogue */
export const sh28 = (c: Ctx): SceneOut => {
  const { t, d } = c;
  const prog = clamp(0.2 + (t / Math.max(1, d)) * 0.8, 0.2, 1);
  const p = jalalPaint(t, { expr: 'smile', lean: 9 }, false, '#ffe054');
  return {
    bg: 'workshop',
    pal: PAL.morning,
    worktable: true,
    cam: c.cam([
      { d: 6.5, a: [1285, 575, 2.65], b: [1310, 565, 2.85] },
      { d: 99, a: [1210, 455, 1.78], b: [1230, 445, 1.9] },
    ]),
    actors: [
      {
        id: 'N',
        x: 980,
        flip: false,
        expr: 'soft',
        look: 0.65,
        lookY: 0.35,
        paper: true,
        hf: [1065, WORKTABLE_Y - 16],
        z: 'front',
      },
      p,
    ],
    props: (
      <>
        <SignboardV2
          x={1285}
          y={WORKTABLE_Y - 26}
          s={0.58}
          ropes={false}
          paintProgress={prog}
          subLineScale={0.74}
        />
        <PaintPotsAndTools x={1545} y={WORKTABLE_Y - 4} openPot />
      </>
    ),
  };
};

/* SH29 — Midday to afternoon transition: Board V2 completed on worktable; Jalal & Nabil inspect */
export const sh29 = (c: Ctx): SceneOut => {
  const { t } = c;
  return {
    bg: 'workshop',
    pal: PAL.afternoon,
    worktable: true,
    cam: c.cam([
      { d: 99, a: [1200, 470, 1.55], b: [1250, 460, 1.75] },
    ]),
    actors: [
      {
        id: 'N',
        x: 990,
        flip: false,
        expr: 'smile',
        look: 0.65,
        lookY: 0.55,
        paper: true,
        hf: [1085, 540 + sway(t, 5, 2.5)],
        z: 'front',
      },
      {
        id: 'J',
        x: 1420,
        flip: true,
        expr: 'thinking',
        lean: -3,
        tilt: -4,
        look: -0.6,
        lookY: 0.55,
        hf: [1360, 520],
        brush: true,
      },
    ],
    props: (
      <>
        <SignboardV2
          x={1265}
          y={WORKTABLE_Y - 26}
          s={0.58}
          ropes={false}
          paintProgress={1}
          subLineScale={0.74}
        />
        <PaintPotsAndTools x={1555} y={WORKTABLE_Y - 4} />
      </>
    ),
  };
};

/* SH30 — Board V2 hung outside bookshop; Jalal & Nabil stand on opposite side of road testing readability */
export const sh30 = (c: Ctx): SceneOut => {
  return {
    bg: 'bazaar',
    pal: PAL.afternoon,
    bgProps: { openShutter: true, dusk: true },
    cam: c.cam([
      { d: 99, a: [960, 495, 1.18], b: [1010, 465, 1.38] },
    ]),
    actors: [
      {
        id: 'J',
        x: 740,
        flip: false,
        expr: 'thinking',
        look: 0.65,
        lookY: -0.65,
        tilt: -6,
        z: 'front',
      },
      {
        id: 'N',
        x: 880,
        flip: false,
        expr: 'thinking',
        look: 0.55,
        lookY: -0.65,
        tilt: -6,
        paper: true,
        z: 'front',
      },
    ],
    props: <SignboardV2 x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={0.92} subLineScale={0.74} />,
  };
};

/* SH31 — Nabil points to lower tagline: “পাতাঘর পড়া যায়। কিন্তু নিচের লাইনটা আরেকটু বড় করলে ভালো হয়।” */
export const sh31 = (c: Ctx): SceneOut => {
  const { t } = c;
  return {
    bg: 'bazaar',
    pal: PAL.afternoon,
    bgProps: { openShutter: true, dusk: true },
    cam: c.cam([
      { d: 5.5, a: [820, 445, 1.95], b: [835, 440, 2.08] },
      { d: 4.5, a: [1100, 265, 2.55], b: [1100, 268, 2.7] },
      { d: 99, a: [810, 445, 2.05], b: [820, 440, 2.15] },
    ]),
    actors: [
      {
        id: 'J',
        x: 730,
        flip: false,
        expr: t > 4.2 ? 'stern' : 'thinking',
        look: 0.65,
        lookY: -0.65,
        tilt: -5,
        z: 'front',
      },
      {
        id: 'N',
        x: 880,
        flip: false,
        expr: 'thinking',
        look: 0.55,
        lookY: -0.65,
        tilt: -5,
        hf: [950, 440 + sway(t, 5, 2.2)],
        paper: true,
        z: 'front',
      },
    ],
    props: <SignboardV2 x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={0.92} subLineScale={0.74} />,
  };
};

/* SH32 — Jalal & Nabil rework lower line to V2.1 (larger ‘বই ও পাঠচক্র’); Tania arrives & approves */
export const sh32 = (c: Ctx): SceneOut => {
  const { t, d } = c;
  const subScale = lerp(0.74, 1.08, easeInOut(clamp(t / 5.5)));
  const taniaIn = t > d * 0.48;
  return {
    bg: 'bazaar',
    pal: PAL.afternoon,
    bgProps: { openShutter: true, dusk: true },
    cam: c.cam([
      { d: 5.2, a: [1100, 268, 2.65], b: [1100, 265, 2.45] },
      { d: 99, a: [1010, 455, 1.55], b: [1025, 445, 1.68] },
    ]),
    actors: [
      {
        id: 'J',
        x: 840,
        flip: false,
        expr: taniaIn ? 'smile' : 'neutral',
        look: 0.6,
        lookY: -0.6,
        brush: true,
        brushPaint: '#f7f4e6',
        z: 'front',
      },
      {
        id: 'N',
        x: 970,
        flip: false,
        expr: 'smile',
        look: 0.5,
        lookY: -0.6,
        ruler: true,
        z: 'front',
      },
      ...(taniaIn
        ? [
            {
              id: 'T' as const,
              x: 1180,
              flip: true,
              expr: 'smile' as const,
              look: -0.5,
              lookY: -0.6,
              notebook: true,
              z: 'front' as const,
            },
          ]
        : []),
    ],
    props: <SignboardV2 x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={0.92} subLineScale={subScale} />,
  };
};

/* SH33 — Rickshaw decelerates & stops; woman passenger reads Board V2.1 & asks Tania about children's books */
export const sh33 = (c: Ctx): SceneOut => {
  const { t } = c;
  const stopT = 4.8;
  const decel = easeOut(clamp(t / stopT));
  const rickX = lerp(240, 680, decel);
  const wheelRot = decel * 420;
  const steppedDown = t > 6.2;
  const wCust = walkTo(t, 640, 880, 6.2, 8.8);

  return {
    bg: 'bazaar',
    pal: PAL.afternoon,
    bgProps: { openShutter: true, dusk: true },
    cam: c.cam([
      { d: 5.5, a: [860, 510, 1.2], b: [920, 485, 1.38] },
      { d: 99, a: [980, 445, 1.62], b: [1010, 430, 1.72] },
    ]),
    actors: [
      // Rickshaw puller
      {
        id: 'V',
        x: rickX + 68,
        y: 925,
        scale: 0.92,
        flip: false,
        expr: 'neutral',
        look: 0.5,
      },
      // Woman customer (on rickshaw before 6.2s, then steps onto road and speaks to Tania)
      {
        id: 'W',
        x: steppedDown ? wCust.x : rickX - 85,
        y: steppedDown ? 930 : 845,
        sit: steppedDown ? 0 : 40,
        walk: steppedDown ? wCust.walk : null,
        walkBlend: steppedDown ? wCust.blend : 0,
        flip: false,
        expr: t > 11 ? 'smile' : 'thinking',
        look: 0.65,
        lookY: t < 8.5 ? -0.65 : 0.05,
        tilt: t < 8.5 ? -7 : 0,
        hf: steppedDown && t < 11.5 ? [940, 480] : null,
        z: 'front',
      },
      // Tania welcoming customer at bookshop entrance
      {
        id: 'T',
        x: 1120,
        flip: true,
        expr: 'smile',
        look: -0.65,
        lookY: 0.05,
        hf: t > 10.5 ? [1045, 510] : null,
        notebook: true,
        z: 'front',
      },
      // Jalal watching from side
      {
        id: 'J',
        x: 1340,
        flip: true,
        expr: 'soft',
        look: -0.7,
        lookY: 0.05,
      },
    ],
    props: (
      <>
        <SignboardV2 x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={0.92} subLineScale={1.08} />
        <Rickshaw x={rickX} y={930} s={0.92} wheelRot={wheelRot} />
        <BookStack x={1210} y={638} s={1} />
      </>
    ),
  };
};

/* SH34 — Woman enters bookshop; Jalal gazes up at Board V2.1 with quiet fulfillment (“মানুষের পথও দেখাইতেছে”) */
export const sh34 = (c: Ctx): SceneOut => {
  const { t } = c;
  const wEnter = walkTo(t, 880, 1085, 0, 3.6);
  return {
    bg: 'bazaar',
    pal: PAL.afternoon,
    bgProps: { openShutter: true, dusk: true },
    cam: c.cam([
      { d: 4.5, a: [1120, 460, 1.55], b: [1160, 445, 1.72] },
      { d: 99, a: [1220, 385, 2.05], b: [1180, 345, 2.22] },
    ]),
    actors: [
      {
        id: 'W',
        x: wEnter.x,
        walk: wEnter.walk,
        walkBlend: wEnter.blend,
        flip: false,
        expr: 'smile',
        look: 0.5,
        op: t > 3.2 ? clamp(1 - (t - 3.2) / 1.2) : 1,
      },
      {
        id: 'T',
        x: 1140,
        flip: true,
        expr: 'smile',
        look: -0.5,
        notebook: true,
      },
      {
        id: 'J',
        x: 1290,
        flip: true,
        expr: 'smile',
        lean: -1,
        tilt: -5,
        look: -0.45,
        lookY: -0.65,
        brush: true,
        z: 'front',
      },
    ],
    props: <SignboardV2 x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={0.92} subLineScale={1.08} />,
  };
};

/* SH35 — Next afternoon: Bookshop opening day interior; children reading on mat, Nabil taking photos */
export const sh35 = (c: Ctx): SceneOut => {
  const { t } = c;
  return {
    bg: 'bookshop',
    pal: PAL.ending,
    cam: c.cam([
      { d: 99, a: [960, 520, 1.12], b: [1040, 505, 1.28] },
    ]),
    actors: [
      // Tania behind bookshop counter / shelf
      {
        id: 'T',
        x: 680,
        flip: false,
        expr: 'smile',
        look: 0.6,
        lookY: 0.25,
        notebook: true,
      },
      // Two children sitting on woven reading mat turning pages
      {
        id: 'K1',
        x: 1260,
        y: 895,
        sit: 110,
        flip: false,
        expr: 'smile',
        look: 0.5,
        lookY: 0.55,
        hf: [1320 + sway(t, 10, 1.8), 795],
        z: 'front',
      },
      {
        id: 'K2',
        x: 1480,
        y: 895,
        sit: 110,
        flip: true,
        expr: 'smile',
        look: -0.5,
        lookY: 0.55,
        hf: [1420 + sway(t, 8, 2.1), 795],
        z: 'front',
      },
      // Nabil near entrance taking photos with phone
      {
        id: 'N',
        x: 420,
        flip: false,
        expr: 'smile',
        look: 0.7,
        lookY: 0.1,
        phone: true,
        hf: [495, 445],
      },
      // Jalal watching warmly, preparing to leave
      {
        id: 'J',
        x: 920,
        flip: false,
        expr: 'smile',
        look: 0.6,
        lookY: 0.3,
        brush: true,
      },
    ],
    props: (
      <>
        <BookStack x={1365} y={880} s={0.95} />
        <BookStack x={780} y={680} s={1} />
      </>
    ),
  };
};

/* SH36 — Nabil calls Jalal: “চাচা, একটা কথা ছিল... আপনে আমাকে একটু হাতের লেখা শিখাইবেন?” */
export const sh36 = (c: Ctx): SceneOut => {
  const { t } = c;
  const turned = t > 2.2;
  return {
    bg: 'bazaar',
    pal: PAL.ending,
    bgProps: { openShutter: true },
    cam: c.cam([
      { d: 6.5, a: [940, 455, 1.78], b: [955, 450, 1.9] },
      { d: 99, a: [1040, 435, 2.12], b: [1050, 430, 2.25] },
    ]),
    actors: [
      {
        id: 'N',
        x: 820,
        flip: false,
        expr: t < 7.5 ? 'worried' : 'soft',
        lean: 4,
        look: 0.65,
        lookY: t > 8.5 && t < 12.5 ? -0.55 : 0.05,
        hf: t > 9.0 ? [910, 485 + sway(t, 8, 1.8)] : null,
        phone: t < 4.5,
        z: 'front',
      },
      {
        id: 'J',
        x: 1110,
        flip: turned,
        expr: t < 6.0 ? 'surprised' : 'soft',
        lean: 0,
        look: turned ? -0.65 : 0.5,
        lookY: 0.05,
        brush: true,
        z: 'front',
      },
    ],
    props: <SignboardV2 x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={0.92} subLineScale={1.08} />,
  };
};

/* SH37 — Brush Handoff (4 phases: start -> contact -> release -> recovery): “শিখমু দুইজনেই... চুক্তি রইল।” */
export const sh37 = (c: Ctx): SceneOut => {
  const { t } = c;
  // 4-phase object handoff (Bible §8 & Storyboard SH37):
  // Phase 1 (0..3.2s): Jalal extends brush handle toward Nabil
  // Phase 2 (3.2..5.0s): Contact at x=965, y=515; Nabil's fingers wrap handle
  // Phase 3 (5.0..6.8s): Jalal releases; Nabil feels weight & adjusts wrist slightly
  // Phase 4 (6.8s+): Mutual agreement & warm smile ("চুক্তি রইল")
  const contactT = 3.8;
  const releaseT = 5.2;
  const pExtend = easeInOut(clamp(t / contactT));
  const pRecover = easeInOut(clamp((t - releaseT) / 2.2));

  const jHand: [number, number] =
    t < releaseT
      ? [lerp(1055, 965, pExtend), lerp(545, 515, pExtend)]
      : [lerp(965, 1045, pRecover), lerp(515, 535, pRecover)];

  const nHand: [number, number] =
    t < contactT
      ? [lerp(875, 958, pExtend), lerp(555, 518, pExtend)]
      : [lerp(958, 935, pRecover), lerp(518, 526, pRecover)];

  const nHasBrush = t >= contactT;

  return {
    bg: 'bazaar',
    pal: PAL.ending,
    bgProps: { openShutter: true },
    cam: c.cam([
      { d: 6.8, a: [965, 505, 2.55], b: [965, 500, 2.75] },
      { d: 99, a: [965, 440, 1.85], b: [965, 435, 1.95] },
    ]),
    actors: [
      {
        id: 'N',
        x: 825,
        flip: false,
        expr: t > releaseT ? 'smile' : 'soft',
        lean: 3,
        look: t < releaseT ? 0.55 : 0.65,
        lookY: t < releaseT ? 0.45 : 0.05,
        hf: nHand,
        brush: nHasBrush,
        brushPaint: '#ffe054',
        z: 'front',
      },
      {
        id: 'J',
        x: 1110,
        flip: true,
        expr: 'smile',
        lean: 2,
        look: t < releaseT ? -0.55 : -0.65,
        lookY: t < releaseT ? 0.45 : 0.05,
        hf: jHand,
        brush: !nHasBrush,
        brushPaint: '#ffe054',
        z: 'front',
      },
    ],
    props: <SignboardV2 x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={0.92} subLineScale={1.08} />,
  };
};

/* SH38 — Signing both names in the corner of Board V2.1: ‘অক্ষর: জলাল’ & ‘নকশা: নাবিল’ while Tania watches */
export const sh38 = (c: Ctx): SceneOut => {
  const { t, d } = c;
  const sigProg = clamp((t - 2.5) / Math.max(4, d * 0.55), 0, 1);
  const jalalSigning = t >= 2.0 && sigProg < 0.5;
  const nabilSigning = sigProg >= 0.5 && sigProg < 0.95;

  return {
    bg: 'bazaar',
    pal: PAL.ending,
    bgProps: { openShutter: true },
    cam: c.cam([
      { d: d * 0.62, a: [1100, 275, 2.65], b: [1100, 275, 2.8] },
      { d: 99, a: [1060, 420, 1.52], b: [1060, 410, 1.62] },
    ]),
    actors: [
      {
        id: 'J',
        x: 920,
        flip: false,
        expr: 'smile',
        look: 0.55,
        lookY: -0.65,
        tilt: -6,
        hf: jalalSigning ? [985 + sway(t, 12, 1.2), 312] : null,
        brush: !nabilSigning,
        brushPaint: '#d9e8c5',
        z: 'front',
      },
      {
        id: 'N',
        x: 1210,
        flip: true,
        expr: 'smile',
        look: -0.55,
        lookY: -0.65,
        tilt: -6,
        hf: nabilSigning ? [1215 + sway(t, 12, 1.2), 312] : null,
        brush: nabilSigning,
        brushPaint: '#d9e8c5',
        z: 'front',
      },
      {
        id: 'T',
        x: 740,
        flip: false,
        expr: 'smile',
        look: 0.65,
        lookY: -0.55,
        notebook: true,
      },
    ],
    props: (
      <SignboardV2
        x={SIGN_MOUNT_POS[0]}
        y={SIGN_MOUNT_POS[1]}
        s={0.92}
        subLineScale={1.08}
        signatures={sigProg}
      />
    ),
  };
};

/* SH39 — New day in workshop -> match cut to Jalal & Nabil hanging Jalal's upgraded shop board */
export const sh39 = (c: Ctx): SceneOut => {
  const { t, d } = c;
  const hangBeat = t > d * 0.48;
  if (!hangBeat) {
    return {
      bg: 'workshop',
      pal: PAL.ending,
      worktable: true,
      cam: c.cam([
        { d: 99, a: [1180, 455, 1.72], b: [1200, 445, 1.85] },
      ]),
      actors: [
        {
          id: 'N',
          x: 980,
          flip: false,
          expr: 'smile',
          look: 0.65,
          lookY: 0.45,
          paper: true,
          hf: [1120, WORKTABLE_Y - 16],
          z: 'front',
        },
        {
          id: 'J',
          x: 1360,
          flip: true,
          expr: 'smile',
          lean: 5,
          look: -0.6,
          lookY: 0.45,
          hf: [1210 + sway(t, 14, 1.8), WORKTABLE_Y - 18],
          brush: true,
        },
      ],
      props: (
        <>
          <LayoutPaperSheet x={1155} y={WORKTABLE_Y - 18} s={0.66} showGuides />
          <JalalShopBoard x={1375} y={WORKTABLE_Y - 26} s={0.58} upgraded />
          <PaintPotsAndTools x={1545} y={WORKTABLE_Y - 4} />
        </>
      ),
    };
  }

  // Second half of SH39: Hanging Jalal's new board (‘জলাল আর্ট — হাতে আঁকা ও ডিজাইনের কাজ’)
  const liftP = easeInOut(clamp((t - d * 0.48) / 4.5));
  const boardY = lerp(310, 238, liftP);
  return {
    bg: 'bazaar',
    pal: PAL.ending,
    bgProps: { openShutter: true },
    cam: c.cam([
      { d: 99, a: [1080, 390, 1.55], b: [1060, 420, 1.4] },
    ]),
    actors: [
      {
        id: 'J',
        x: 960,
        flip: false,
        expr: 'smile',
        lean: -4,
        tilt: -8,
        look: 0.45,
        lookY: -0.75,
        hf: liftP < 0.85 ? [965, boardY + 62] : null,
        hr: liftP < 0.85 ? [935, boardY + 62] : null,
        z: 'front',
      },
      {
        id: 'N',
        x: 1230,
        flip: true,
        expr: 'smile',
        lean: -3,
        tilt: -8,
        look: -0.45,
        lookY: -0.75,
        hf: liftP < 0.85 ? [1225, boardY + 62] : null,
        z: 'front',
      },
    ],
    props: <JalalShopBoard x={SIGN_MOUNT_POS[0]} y={boardY} s={1.08} upgraded />,
  };
};

/* SH40 — Final shot (visual echo of SH01): Jalal stands across road reading his clear new sign; slow pull-back */
export const sh40 = (c: Ctx): SceneOut => {
  const { t } = c;
  const nod = Math.sin(t * 1.8) * 2.2;
  return {
    bg: 'bazaar',
    pal: PAL.ending,
    bgProps: { openShutter: true },
    cam: c.cam([
      { d: 99, a: [1040, 435, 1.42], b: [960, 495, 1.06] },
    ]),
    actors: [
      // Nabil working on a new layout inside doorway / table
      {
        id: 'N',
        x: 1120,
        y: 865,
        scale: 0.84,
        flip: true,
        expr: 'smile',
        lean: 6,
        look: -0.4,
        lookY: 0.45,
        paper: true,
      },
      // Jalal standing on the road opposite, reading his clear signboard with quiet satisfaction
      {
        id: 'J',
        x: 820,
        flip: false,
        expr: 'smile',
        lean: 0,
        tilt: -5 + nod,
        look: 0.55,
        lookY: -0.6,
        brush: true,
        brushPaint: '#ffe054',
        z: 'front',
      },
    ],
    props: <JalalShopBoard x={SIGN_MOUNT_POS[0]} y={SIGN_MOUNT_POS[1]} s={1.08} upgraded />,
  };
};
