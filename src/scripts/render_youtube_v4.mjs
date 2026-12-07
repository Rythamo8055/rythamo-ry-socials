import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'youtube_v4.html')).href;
const outDir = join(root, 'out', 'youtube_v4');
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  for (const k of ['av_gold', 'av_crimson', 'av_obsidian', 'yt_banner', 'social_banner']) {
    const b64 = await page.evaluate((key) => window.RENDER_ITEM(key), k);
    writeFileSync(join(outDir, `${k}.png`), Buffer.from(b64, 'base64'));
    console.log(`Rendered ${k}.png`);
  }

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', join(outDir, 'av_gold.png'),
    '-i', join(outDir, 'av_crimson.png'),
    '-i', join(outDir, 'av_obsidian.png'),
    '-filter_complex', '[0:v][1:v][2:v]hstack=inputs=3,scale=1800:-1[out]',
    '-map', '[out]',
    join(outDir, 'Ry_grain_smoothV_3up.png'),
  ]);

  // Circular Avatar Overlap Mockup using crisp crimson-V smooth/grain contrast
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', join(outDir, 'social_banner.png'),
    '-i', join(outDir, 'av_crimson.png'),
    '-filter_complex',
    `[1:v]scale=230:230,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-115,Y-115),108),255,0)'[circ];` +
    `color=c=0x090b15:s=1500x620:d=0.1[bg];` +
    `[bg][0:v]overlay=0:0[withbn];` +
    `[withbn][circ]overlay=42:376:shortest=1[out]`,
    '-map', '[out]', '-frames:v', '1', '-update', '1',
    join(outDir, 'mockup_v4.png'),
  ]);
  console.log('Built Ry_grain_smoothV_3up.png and mockup_v4.png');
} finally {
  await browser.close();
}
