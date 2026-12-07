import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'formal_logos.html')).href;
const manifest = JSON.parse(readFileSync(join(root, 'assets', 'atelier_bold_svgs', 'paths.json'), 'utf8'));
const outDir = join(root, 'out', 'ry_atelier_bold');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const keys = [
  '04B_bold_1_medium',
  '04B_bold_2_hero',
  '04B_bold_3_thick',
  '04B_bold_4_heavy',
];

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  for (const key of keys) {
    const { paths, drawScale } = manifest[key];
    const b64 = await page.evaluate(
      ({ p, sc }) => window.RENDER_FORMAL(p, sc),
      { p: paths, sc: drawScale }
    );
    writeFileSync(join(outDir, `${key}.png`), Buffer.from(b64, 'base64'));
    console.log(`Rendered ${key}.png`);
  }

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    ...keys.flatMap((k) => ['-i', join(outDir, `${k}.png`)]),
    '-filter_complex',
    '[0:v][1:v]hstack=inputs=2[top];[2:v][3:v]hstack=inputs=2[bot];[top][bot]vstack=inputs=2,scale=1600:-1[out]',
    '-map', '[out]',
    join(outDir, 'ry_atelier_bold_4up.png'),
  ]);
  console.log('Built ry_atelier_bold_4up.png');

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    ...keys.flatMap((k) => ['-i', join(outDir, `${k}.png`)]),
    '-filter_complex',
    '[0:v]scale=128:128[a];[1:v]scale=128:128[b];[2:v]scale=128:128[c];[3:v]scale=128:128[d];[a][b][c][d]hstack=inputs=4[out]',
    '-map', '[out]',
    join(outDir, 'ry_atelier_bold_avatar_strip.png'),
  ]);
  console.log('Built ry_atelier_bold_avatar_strip.png');
} finally {
  await browser.close();
}
