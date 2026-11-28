import { SEGMENTS } from '../data/timeline';
import type { Expr } from '../art/Person';
import { FPS } from './story';

/** line → speaker → emotion override for quoted dialogue beats in Script.md */
const LINE_EMOTION: Record<number, Partial<Record<string, Expr>>> = {
  // Scene 1: Passerby & Jalal
  21: { P: 'thinking' }, // “চাচা, এইখানে কী দোকান হইব?”
  25: { J: 'smile' },    // “বোর্ডেই তো লেখা আছে বাবা, পাতাঘর।”
  27: { P: 'bitter', J: 'surprised' }, // “পাতা তো বুঝলাম। ঘরটা কই?”

  // Scene 2: Tania's commission
  67: { T: 'soft' },     // “চাচা, বোর্ডটা এমন কইরা বানাইয়েন, দূর থেইকাই যেন মানুষ পড়তে পারে।”
  68: { J: 'smile' },    // “পারব না মানে? কী নাম লিখতে হইব?”
  70: { T: 'soft' },     // “দোকানের নাম পাতাঘর...”
  71: { J: 'smile' },    // “তুমি চিন্তা কইরো না মা। এই হাটে আমার লেখার নামডাক আছে।”

  // Scene 3: Nabil's layout suggestion
  83: { N: 'soft' },     // “চাচা, এইভাবে লিখলে নামটা দূর থেইকাও পরিষ্কার দেখা যাইব।”
  89: { J: 'stern' },    // “এইডা আবার কেমন লেখা? বইয়ের দোকান খুলবে, হাসপাতালের নাম না।”
  93: { N: 'smile', J: 'bitter' }, // “সৌন্দর্য থাকুক চাচা। কিন্তু মানুষ যদি পড়তেই না পারে...”
  97: { J: 'stern' },    // “তুমি তোমার কম্পিউটারের কাজ করো বাবা। হাতে লিখতে গেলে হাতেরও একটা মায়া লাগে।”
  101: { N: 'soft' },    // “ঠিক আছে চাচা, কাল আরেকবার দেইখা যাইবেন।”

  // Scene 4: Two schoolchildren
  115: { K1: 'thinking' }, // “এইডা কী লেখা রে?”
  117: { K2: 'surprised' }, // “পাতা... তারপর কী জানি!”
  119: { J: 'smile' },   // “এই যে বাবা, বোর্ডে কী লেখা আছে কও তো?”
  123: { K1: 'surprised', J: 'sad' }, // “চাচা, আপনি কি গাছের দোকান দিছেন?”
  127: { J: 'worried' }, // “ক্যান, বইয়ের দোকান মনে হয় না?”
  131: { K1: 'neutral', J: 'sad' }, // “দূর থেইকা পাতাগুলা দেখা যায়। নামটা দেখা যায় না।”

  // Scene 5: Tania asks to fix the board
  143: { T: 'worried' }, // “চাচা, একটা কথা কই?”
  145: { J: 'soft' },    // “কও মা।”
  147: { T: 'worried', J: 'sad' }, // “বোর্ডটা কি আরেকবার ঠিক করা যায়?”
  151: { T: 'soft', J: 'sad' }, // “আপনের হাতের কাজ আমার ভালো লাগছে...”
  153: { J: 'bitter', T: 'surprised' }, // “তাইলে নাবিলের মেশিনের ছাপা বোর্ড লাগাও। আমারটা নামাইয়া ফেলো।”
  157: { T: 'surprised' }, // “চাচা, আমি কি আপনাকে কাজটা বাদ দিতে কইছি?”
  163: { T: 'soft', J: 'thinking' }, // “সব সুন্দর জিনিস সবার কাজে লাগে না চাচা...”

  // Scene 6: Night courtyard
  189: { J: 'sad' },     // “তাইলে কি আমার শেখা সবই পুরান হইয়া গেল?”

  // Scene 7: Learning from Nabil
  197: { J: 'soft' },    // “বাবা, একটা কথা জিগাই?”
  199: { N: 'soft' },    // “কন চাচা।”
  201: { J: 'thinking' }, // “এই যে তুমি কও, দূর থেইকা নাম পড়া যায় না। এইডা ঠিক করার উপায় কী?”
  205: { N: 'smile', J: 'thinking' }, // “আপনে যদি অক্ষরগুলার মাঝখানের ফাঁকটা একটু ঠিক করেন...”
  207: { J: 'worried' }, // “তাইলে আমার আঁকা নকশাডা?”
  209: { N: 'smile', J: 'soft' }, // “সেইডা থাকব। পাতার নকশাটা আপনের হাতে যেমন সুন্দর হয়...”
  217: { J: 'smile' },   // “আচ্ছা, আগে তুমি এই পাতার ডগাটা আঁকো দেখি।”
  221: { J: 'smile', N: 'smile' }, // “ওইভাবে ধরলে তো পাতা না, আলুর বস্তা হইয়া যাইব!”

  // Scene 8: Working together
  237: { J: 'thinking' }, // “বাবা, তোমাগো এই কম্পিউটারে কি সবকিছু করা যায়?”
  239: { N: 'soft' },    // “সব না চাচা। কিছু জিনিস এখনো হাতে করলেই ভালো হয়।”
  241: { J: 'smile' },   // “এইবার ঠিক কথা কইছো।”

  // Scene 9: Across the road & Rickshaw customer
  257: { J: 'thinking' }, // “এবার কী মনে হয়?”
  261: { N: 'thinking', J: 'stern' }, // “পাতাঘর পড়া যায়। কিন্তু নিচের লাইনটা আরেকটু বড় করলে ভালো হয়।”
  271: { T: 'smile' },   // “এবার তো বেশ ভালো লাগতেছে।”
  275: { W: 'thinking' }, // “মা, এইখানেই কি বাচ্চাদের বই পড়ার ব্যবস্থা?”
  277: { T: 'smile', J: 'soft' }, // “জি খালা, এইখানেই।”

  // Scene 10: Opening day & Mutual learning
  295: { N: 'soft' },    // “চাচা, একটা কথা ছিল।”
  297: { J: 'soft' },    // “কও বাবা।”
  299: { N: 'worried', J: 'surprised' }, // “আপনে আমাকে একটু হাতের লেখা শিখাইবেন?”
  303: { J: 'surprised' }, // “তুমি তো মেশিনে সুন্দর ডিজাইন করো!”
  305: { N: 'soft', J: 'soft' }, // “ডিজাইন করতে পারি। কিন্তু এই যে আপনার হাতের লেখার মধ্যে একটু বাঁক আছে...”
  311: { J: 'smile', N: 'smile' }, // “শিখমু দুইজনেই। তুমি আমারে মাপ শেখাইবা, আমি তোমারে তুলি ধরা শেখামু।”
  315: { N: 'smile' },   // “চুক্তি রইল।”

  // Scene 11: Two names on the board
  325: { J: 'soft' },    // “মা, বোর্ডের এক কোণায় দুইজনের নাম লিখলে কেমন হয়?”
  327: { T: 'smile' },   // “লিখেন না চাচা। আপনাদের দুইজনের কাজ।”
  341: { T: 'smile', J: 'smile', N: 'smile' }, // “দুইজনের হাতের কাজ একসঙ্গে হইছে, তাই বোর্ডটাও আলাদা সুন্দর হইছে।”

  // Scene 12: New day, new board
  353: { N: 'smile' },   // “চাচা, এই কাজটা একসঙ্গে করব নাকি?”
  357: { J: 'smile', N: 'smile' }, // “হুম, এইখানে অক্ষরের ফাঁকটা ঠিক হয় নাই। আর এই পাতার ডগাটা একটু বাঁকাইয়া দাও।”
};

const HOLD = 1.4;
const LAG = 0.45;

type Hit = { t0: number; t1: number; line: number; expr: Expr };
const HITS: Record<string, Hit[]> = {};

for (const s of SEGMENTS) {
  const map = LINE_EMOTION[s.line];
  if (!map) continue;
  for (const [actorId, expr] of Object.entries(map)) {
    if (!expr) continue;
    (HITS[actorId] ??= []).push({ t0: s.t0, t1: s.t1, line: s.line, expr });
  }
}
for (const k of Object.keys(HITS)) HITS[k].sort((a, b) => a.t0 - b.t0);

const EPS = 1 / FPS;

export function lineEmotion(sp: string, g: number, fallback: Expr): Expr {
  const hits = HITS[sp];
  if (!hits || hits.length === 0) return fallback;
  let lo = 0,
    hi = hits.length - 1,
    idx = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (hits[mid].t0 <= g) {
      idx = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  if (idx < 0) return fallback;
  const h = hits[idx];
  if (g <= h.t1 + HOLD) return h.expr;
  return fallback;
}

export function smoothEmotion(
  sp: string,
  g: number,
  fallback: Expr,
): { expr: Expr; expr2: Expr; exprK: number } {
  const cur = lineEmotion(sp, g, fallback);
  const prev = lineEmotion(sp, g - LAG, fallback);
  if (cur === prev) return { expr: cur, expr2: cur, exprK: 0 };
  let lo = g - LAG,
    hi = g;
  while (hi - lo > EPS) {
    const mid = (lo + hi) * 0.5;
    if (lineEmotion(sp, mid, fallback) === cur) hi = mid;
    else lo = mid;
  }
  const u = Math.min(1, Math.max(0, (g - hi) / LAG));
  const k = u * u * (3 - 2 * u);
  return { expr: prev, expr2: cur, exprK: k };
}
