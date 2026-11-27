import path from 'node:path';
import fs from 'node:fs';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';

const timelineSrc = fs.readFileSync(path.resolve('src/data/timeline.ts'), 'utf8');
const totalSec = parseFloat(timelineSrc.match(/TOTAL_SECONDS\s*=\s*([0-9.]+)/)[1]);
const starts = JSON.parse(timelineSrc.match(/SCENE_STARTS:\s*number\[\]\s*=\s*(\[[^\]]+\])/)[1]);
const FPS = 30;

const arg = (process.argv[2] || 'auto').trim();
const outDir = path.resolve('out/stills');
fs.mkdirSync(outDir, { recursive: true });

let frames = [];
if (arg === 'auto' || !arg) {
  for (let i = 0; i < starts.length; i++) {
    const s0 = starts[i];
    const s1 = i + 1 < starts.length ? starts[i + 1] : totalSec;
    frames.push(Math.round(((s0 + s1) * 0.5) * FPS));
  }
} else {
  frames = arg.split(',').map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n));
}

const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public') });
const inputProps = { audio: false };
const browser = await openBrowser('chrome');
try {
  const composition = await selectComposition({ serveUrl, id: 'Film', inputProps, puppeteerInstance: browser });
  for (const f of frames) {
    if (f < 0 || f >= composition.durationInFrames) continue;
    const out = path.join(outDir, `f${String(f).padStart(5, '0')}.png`);
    await renderStill({ composition, serveUrl, frame: f, output: out, inputProps, puppeteerInstance: browser });
    console.log('Rendered still', out);
  }
} finally {
  await browser.close({ silent: true });
}
