import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'youtube_v2.html')).href;
const outDir = join(root, 'out', 'youtube_v2');
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  for (const k of ['Y1_avatar', 'Y1_banner', 'Y2_avatar', 'Y2_banner', 'Y3_avatar', 'Y3_banner']) {
    const b64 = await page.evaluate((key) => window.RENDER_ITEM(key), k);
    writeFileSync(join(outDir, `${k}.png`), Buffer.from(b64, 'base64'));
    console.log(`Rendered ${k}.png`);
  }

  // Build 3-row YouTube Desktop-crop + Circular Avatar preview strip
  for (const ed of ['Y1', 'Y2', 'Y3']) {
    const av = join(outDir, `${ed}_avatar.png`);
    const bn = join(outDir, `${ed}_banner.png`);
    const row = join(outDir, `${ed}_row.png`);
    execFileSync('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-i', bn,
      '-i', av,
      '-filter_complex',
      `[0:v]crop=2560:423:0:508,scale=1920:317[strip];` +
      `[1:v]scale=317:317,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-158.5,Y-158.5),152),255,0)'[circ];` +
      `color=c=0x090b12:s=2260x317:d=0.1[bg];` +
      `[bg][circ]overlay=10:0[withav];` +
      `[withav][strip]overlay=340:0:shortest=1[out]`,
      '-map', '[out]', '-frames:v', '1', '-update', '1',
      row,
    ]);
  }

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', join(outDir, 'Y1_row.png'),
    '-i', join(outDir, 'Y2_row.png'),
    '-i', join(outDir, 'Y3_row.png'),
    '-filter_complex', '[0:v][1:v][2:v]vstack=inputs=3[out]',
    '-map', '[out]',
    join(outDir, 'youtube_3_editions.png'),
  ]);
  console.log('Built youtube_3_editions.png');
} finally {
  await browser.close();
}
