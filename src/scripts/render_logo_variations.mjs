import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'logo_variations.html')).href;
const manifest = JSON.parse(readFileSync(join(root, 'assets', 'atelier_bold_svgs', 'paths.json'), 'utf8'));
const { paths } = manifest['04B_bold_2_hero'];

const outDir = join(root, 'out', 'ry_logo_variations');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const keys = [
  'V1_24k_gold_sunny12',
  'V2_honey_gold_clover6',
  'V3_mezzotint_cookie12',
  'V4_inverted_gold_flower8',
  'V5_thermal_blossom6',
  'V6_cobalt_bloom_clover4',
  'V7_emerald_halation_burst10',
  'V8_peach_ceramic_cookie9',
  'V9_puffy_obsidian_thermal',
];

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 2048, height: 2048 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  for (const k of keys) {
    const b64 = await page.evaluate(
      ({ key, p }) => window.RENDER_VAR(key, p),
      { key: k, p: paths }
    );
    writeFileSync(join(outDir, `${k}.png`), Buffer.from(b64, 'base64'));
    console.log(`Rendered raw ${k}.png`);
  }

  // Convert to crisp lossless RGB + build 3x3 showcase sheet & YouTube circle avatar crop strip
  execFileSync('python3', ['-c', `
import os
from PIL import Image
out_dir = ${JSON.stringify(outDir)}
for k in ${JSON.stringify(keys)}:
    p = os.path.join(out_dir, f'{k}.png')
    Image.open(p).convert('RGB').save(p, 'PNG', optimize=True, compress_level=9)
`]);

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    ...keys.flatMap((k) => ['-i', join(outDir, `${k}.png`)]),
    '-filter_complex',
    '[0:v][1:v][2:v]hstack=inputs=3[r1];[3:v][4:v][5:v]hstack=inputs=3[r2];[6:v][7:v][8:v]hstack=inputs=3[r3];[r1][r2][r3]vstack=inputs=3,scale=2100:-1[out]',
    '-frames:v', '1', '-map', '[out]',
    join(outDir, 'logo_variations_9up.png'),
  ]);

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    ...keys.flatMap((k) => ['-i', join(outDir, `${k}.png`)]),
    '-filter_complex',
    keys.map((_, i) => `[${i}:v]scale=180:180,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-90,Y-90),89),alpha(X,Y),0)'[c${i}]`).join(';')
    + ';' + keys.map((_, i) => `[c${i}]`).join('') + `hstack=inputs=${keys.length}[row];color=c=#090B15:s=${keys.length * 180}x220[bg];[bg][row]overlay=0:20[out]`,
    '-frames:v', '1', '-map', '[out]',
    join(outDir, 'logo_variations_circle_strip.png'),
  ]);
  console.log('Built 9-up grid and circle strip cleanly!');
} finally {
  await browser.close();
}
