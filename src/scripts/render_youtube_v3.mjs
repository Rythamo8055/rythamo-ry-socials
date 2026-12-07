import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'youtube_v3.html')).href;
const outDir = join(root, 'out', 'youtube_v3');
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  for (const k of ['Ry_A_avatar', 'Ry_B_avatar', 'Ry_C_avatar', 'youtube_banner_v3', 'social_banner_v3']) {
    const b64 = await page.evaluate((key) => window.RENDER_ITEM(key), k);
    writeFileSync(join(outDir, `${k}.png`), Buffer.from(b64, 'base64'));
    console.log(`Rendered ${k}.png`);
  }

  // 3-way comparison grid for Ry (V-in-y) Avatar Concepts
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', join(outDir, 'Ry_A_avatar.png'),
    '-i', join(outDir, 'Ry_B_avatar.png'),
    '-i', join(outDir, 'Ry_C_avatar.png'),
    '-filter_complex', '[0:v][1:v][2:v]hstack=inputs=3,scale=1800:-1[out]',
    '-map', '[out]',
    join(outDir, 'Ry_variants_3up.png'),
  ]);

  // Circular Avatar Overlap Mockup (just like D_mockup.png!) over social_banner_v3
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', join(outDir, 'social_banner_v3.png'),
    '-i', join(outDir, 'Ry_A_avatar.png'),
    '-filter_complex',
    `[1:v]scale=230:230,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-115,Y-115),108),255,0)'[circ];` +
    `color=c=0x090b15:s=1500x620:d=0.1[bg];` +
    `[bg][0:v]overlay=0:0[withbn];` +
    `[withbn][circ]overlay=42:376:shortest=1[out]`,
    '-map', '[out]', '-frames:v', '1', '-update', '1',
    join(outDir, 'mockup_v3.png'),
  ]);
  console.log('Built Ry_variants_3up.png and mockup_v3.png');
} finally {
  await browser.close();
}
