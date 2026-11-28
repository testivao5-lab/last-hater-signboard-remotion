import { Ctx, SceneOut, shopAt, SIGN_BOX } from "./kit";
import {
  sh01,
  sh02,
  sh03,
  sh04,
  sh05,
  sh06,
  sh07,
  sh08,
  sh09,
  sh10,
  sh11,
  sh12,
  sh13,
  sh14,
} from "./scenesA";
import {
  sh15,
  sh16,
  sh17,
  sh18,
  sh19,
  sh20,
  sh21,
  sh22,
  sh23,
  sh24,
  sh25,
  sh26,
  sh27,
} from "./scenesB";
import {
  sh28,
  sh29,
  sh30,
  sh31,
  sh32,
  sh33,
  sh34,
  sh35,
  sh36,
  sh37,
  sh38,
  sh39,
  sh40,
} from "./scenesC";

const RAW: ((c: Ctx) => SceneOut)[] = [
  sh01,
  sh02,
  sh03,
  sh04,
  sh05,
  sh06,
  sh07,
  sh08,
  sh09,
  sh10,
  sh11,
  sh12,
  sh13,
  sh14,
  sh15,
  sh16,
  sh17,
  sh18,
  sh19,
  sh20,
  sh21,
  sh22,
  sh23,
  sh24,
  sh25,
  sh26,
  sh27,
  sh28,
  sh29,
  sh30,
  sh31,
  sh32,
  sh33,
  sh34,
  sh35,
  sh36,
  sh37,
  sh38,
  sh39,
  sh40,
];

/** bookshop facade offset per shot (constant within a continuous sequence) — keeps standing heads
 *  clear of the mounted board; see kit.ts SHOP */
export const SHOP_DX: number[] = [
  /*SH01-05*/ 300, 300, 300, 300, 300, /*SH06-16*/ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, /*SH17-21*/ -560, -560, -560, -560, -560, /*SH22-29*/ 0, 0, 0, 0, 0, 0, 0,
  0, /*SH30-34*/ 10, 10, 10, 46, 46, /*SH35*/ 0, /*SH36-38*/ 540, 540, 0,
  /*SH39-40*/ 0, 0,
];

export const SCENES: ((c: Ctx) => SceneOut)[] = RAW.map((f, i) => (c: Ctx) => {
  const dx = shopAt(SHOP_DX[i] ?? 0);
  const out = f(c);
  out.shopDX = dx;
  if (out.bg === "bazaar" && !out.signBoxes)
    out.signBoxes = [
      {
        x0: SIGN_BOX.x0 + dx,
        x1: SIGN_BOX.x1 + dx,
        y0: SIGN_BOX.y0,
        y1: SIGN_BOX.y1,
      },
    ];
  return out;
});
