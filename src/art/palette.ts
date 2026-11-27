export interface Pal {
  wall: string;
  wall2: string;
  floor: string;
  wood: string;
  woodDark: string;
  sky: string;
  sky2: string;
  light: string;
  lightOp: number;
  tint: string;
  tintOp: number;
  vig: number;
  hazeOp: number;
  item: string[];
}

const items = ['#265c3a', '#e8b931', '#a8553f', '#6f8a6a', '#c9b78f', '#4e7385', '#d98a3c', '#8b5e3c'];

export const PAL: Record<string, Pal> = {
  // SH01-SH05: Dawn / early morning after Fajr with light atmospheric haze
  dawn: {
    wall: '#9aa69a',
    wall2: '#7e8c7f',
    floor: '#6b6254',
    wood: '#7d5c3e',
    woodDark: '#4d3723',
    sky: '#dce6e8',
    sky2: '#f2dfc4',
    light: '#ffe6bd',
    lightOp: 0.24,
    tint: '#56737a',
    tintOp: 0.08,
    vig: 0.44,
    hazeOp: 0.18,
    item: items,
  },
  // SH06, SH09-16, SH24-28: Morning workshop & bazaar
  morning: {
    wall: '#b8ab93',
    wall2: '#9e9078',
    floor: '#756450',
    wood: '#8c6540',
    woodDark: '#573d25',
    sky: '#e8f1f2',
    sky2: '#cfe0dc',
    light: '#fff0cc',
    lightOp: 0.25,
    tint: '#f5b864',
    tintOp: 0.04,
    vig: 0.4,
    hazeOp: 0.04,
    item: items,
  },
  // SH07, SH23: Nostalgic memory grade (warm, slightly softened, no sepia cliché)
  memory: {
    wall: '#cfa56e',
    wall2: '#b88d58',
    floor: '#875f3b',
    wood: '#a87644',
    woodDark: '#694626',
    sky: '#fae3b4',
    sky2: '#ecc98b',
    light: '#ffdfa3',
    lightOp: 0.3,
    tint: '#ff9d3b',
    tintOp: 0.075,
    vig: 0.42,
    hazeOp: 0.06,
    item: items,
  },
  // SH08, SH17-19: Midday / daytime market contrast
  day: {
    wall: '#aba391',
    wall2: '#918978',
    floor: '#6e6252',
    wood: '#826142',
    woodDark: '#523b27',
    sky: '#d9e6ea',
    sky2: '#b8ccd1',
    light: '#f4f7f0',
    lightOp: 0.2,
    tint: '#3c5259',
    tintOp: 0.06,
    vig: 0.45,
    hazeOp: 0.02,
    item: items,
  },
  // SH20-21, SH29-34: Late afternoon warm angled light
  afternoon: {
    wall: '#c4a27a',
    wall2: '#aa8963',
    floor: '#735840',
    wood: '#94683e',
    woodDark: '#593d23',
    sky: '#f5d8a8',
    sky2: '#e3b678',
    light: '#ffd48a',
    lightOp: 0.28,
    tint: '#d97b29',
    tintOp: 0.07,
    vig: 0.48,
    hazeOp: 0.05,
    item: items,
  },
  // SH22-23: Jalal's courtyard at night (single warm distant window light)
  night: {
    wall: '#343a4a',
    wall2: '#252a38',
    floor: '#21242e',
    wood: '#523f2d',
    woodDark: '#2e2318',
    sky: '#141b2e',
    sky2: '#0c101d',
    light: '#ffc978',
    lightOp: 0.24,
    tint: '#0e1836',
    tintOp: 0.22,
    vig: 0.72,
    hazeOp: 0.05,
    item: items,
  },
  // SH35-40: Bookshop opening & new day resolution
  ending: {
    wall: '#ccb896',
    wall2: '#b5a07c',
    floor: '#7a664e',
    wood: '#9e7246',
    woodDark: '#63462a',
    sky: '#f7e6c4',
    sky2: '#e6cf9e',
    light: '#ffe4ad',
    lightOp: 0.3,
    tint: '#ffae52',
    tintOp: 0.05,
    vig: 0.38,
    hazeOp: 0.04,
    item: items,
  },
};
