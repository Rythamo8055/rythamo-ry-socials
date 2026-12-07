import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'collections.html')).href;
const outDir = join(root, 'out', 'collections');
mkdirSync(outDir, { recursive: true });

const keys = ['A_avatar', 'A_banner', 'B_avatar', 'B_banner', 'C_avatar', 'C_banner', 'D_avatar', 'D_banner'];

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 1500, height: 1024 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  for (const k of keys) {
    const b64 = await page.evaluate((key) => window.RENDER_ITEM(key), k);
    writeFileSync(join(outDir, `${k}.png`), Buffer.from(b64, 'base64'));
    console.log(`Rendered ${k}.png`);
  }

  // Create composite profile mockups (circular avatar overlaid bottom-left on each banner, then stacked into 2x2 showcase)
  for (const set of ['A', 'B', 'C', 'D']) {
    const av = join(outDir, `${set}_avatar.png`);
    const bn = join(outDir, `${set}_banner.png`);
    const card = join(outDir, `${set}_mockup.png`);
    // Make circular crop mask with thick dark outline border simulating X/LinkedIn profile header
    execFileSync('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-i', bn,
      '-i', av,
      '-filter_complex',
      `[1:v]scale=230:230,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-115,Y-115),108),255,0)'[circ];` +
      `color=c=0x0d0f18:s=1500x620:d=0.1[bg];` +
      `[bg][0:v]overlay=0:0[withbn];` +
      `[withbn][circ]overlay=42:376:shortest=1[out]`,
      '-map', '[out]', '-frames:v', '1', '-update', '1',
      card,
    ]);
  }

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', join(outDir, 'A_mockup.png'),
    '-i', join(outDir, 'B_mockup.png'),
    '-i', join(outDir, 'C_mockup.png'),
    '-i', join(outDir, 'D_mockup.png'),
    '-filter_complex',
    `[0:v][1:v]hstack=inputs=2[top];[2:v][3:v]hstack=inputs=2[bot];[top][bot]vstack=inputs=2,scale=2200:-1[out]`,
    '-map', '[out]',
    join(outDir, 'showcase_4options.png'),
  ]);
  console.log('Built showcase_4options.png');
} finally {
  await browser.close();
}
