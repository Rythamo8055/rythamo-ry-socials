import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'socials.html')).href;
const outDir = join(root, 'out');

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 1500, height: 1024 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  const avatarB64 = await page.evaluate(() => window.RENDER_AVATAR());
  writeFileSync(join(outDir, 'profile_avatar_1024.png'), Buffer.from(avatarB64, 'base64'));

  const bannerB64 = await page.evaluate(() => window.RENDER_BANNER());
  writeFileSync(join(outDir, 'socials_banner_1500x500.png'), Buffer.from(bannerB64, 'base64'));

  console.log('Rendered profile_avatar_1024.png and socials_banner_1500x500.png');
} finally {
  await browser.close();
}
