import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'icons_only.html')).href;
const outDir = join(root, 'out', 'ry_icons');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const keys = [
  '01_r1_1',
  '02_r1_2',
  '03_r1_3',
  '04_r2_1',
  '05_r2_2',
  '06_r2_3',
  '07_r3_1',
  '08_r3_2',
];

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  for (const k of keys) {
    const maskB64 = readFileSync(join(root, 'assets', 'sketches', `${k}.png`)).toString('base64');
    const dataUri = `data:image/png;base64,${maskB64}`;
    const b64 = await page.evaluate((src) => window.RENDER_ICON(src), dataUri);
    writeFileSync(join(outDir, `${k}.png`), Buffer.from(b64, 'base64'));
    console.log(`Rendered ${k}.png`);
  }

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    ...keys.flatMap((k) => ['-i', join(outDir, `${k}.png`)]),
    '-filter_complex',
    '[0:v][1:v][2:v][3:v]hstack=inputs=4[top];[4:v][5:v][6:v][7:v]hstack=inputs=4[bot];[top][bot]vstack=inputs=2,scale=2200:-1[out]',
    '-map', '[out]',
    join(outDir, 'ry_icons_8up.png'),
  ]);
  console.log('Built ry_icons_8up.png');
} finally {
  await browser.close();
}
