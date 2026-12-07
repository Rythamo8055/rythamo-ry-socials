import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'rythamo.html')).href;
const outDir = join(root, 'out', 'rythamo');
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 1500, height: 1024 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  const avPath = join(outDir, 'rythamo_avatar_1024.png');
  const bnPath = join(outDir, 'rythamo_banner_1500x500.png');
  const mockPath = join(outDir, 'rythamo_mockup.png');

  writeFileSync(avPath, Buffer.from(await page.evaluate(() => window.RENDER_AVATAR()), 'base64'));
  writeFileSync(bnPath, Buffer.from(await page.evaluate(() => window.RENDER_BANNER()), 'base64'));

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', bnPath,
    '-i', avPath,
    '-filter_complex',
    `[1:v]scale=230:230,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-115,Y-115),108),255,0)'[circ];` +
    `color=c=0x090b15:s=1500x620:d=0.1[bg];` +
    `[bg][0:v]overlay=0:0[withbn];` +
    `[withbn][circ]overlay=42:376:shortest=1[out]`,
    '-map', '[out]', '-frames:v', '1', '-update', '1',
    mockPath,
  ]);
  console.log('Rendered rythamo_avatar_1024.png, rythamo_banner_1500x500.png, rythamo_mockup.png');
} finally {
  await browser.close();
}
