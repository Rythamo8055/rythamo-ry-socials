import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'formal_logos.html')).href;
const pathsMap = JSON.parse(readFileSync(join(root, 'assets', 'formal_svgs', 'paths.json'), 'utf8'));
const outDir = join(root, 'out', 'ry_formal');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const order = [
  { key: '03A_monoline', scale: 1.05 },
  { key: '03B_editorial', scale: 1.05 },
  { key: '03C_chisel_bold', scale: 1.05 },
  { key: '04A_monoline', scale: 1.08 },
  { key: '04B_atelier', scale: 1.08 },
  { key: '04C_emblem', scale: 1.08 },
];

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  for (const item of order) {
    const b64 = await page.evaluate(
      ({ paths, sc }) => window.RENDER_FORMAL(paths, sc),
      { paths: pathsMap[item.key], sc: item.scale }
    );
    writeFileSync(join(outDir, `${item.key}.png`), Buffer.from(b64, 'base64'));
    console.log(`Rendered ${item.key}.png`);
  }

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    ...order.flatMap((o) => ['-i', join(outDir, `${o.key}.png`)]),
    '-filter_complex',
    '[0:v][1:v][2:v]hstack=inputs=3[top];[3:v][4:v][5:v]hstack=inputs=3[bot];[top][bot]vstack=inputs=2,scale=1950:-1[out]',
    '-map', '[out]',
    join(outDir, 'ry_formal_6up.png'),
  ]);
  console.log('Built ry_formal_6up.png');

  // Also build small-avatar 128px readability comparison strip
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    ...order.flatMap((o) => ['-i', join(outDir, `${o.key}.png`)]),
    '-filter_complex',
    '[0:v]scale=128:128[a];[1:v]scale=128:128[b];[2:v]scale=128:128[c];[3:v]scale=128:128[d];[4:v]scale=128:128[e];[5:v]scale=128:128[f];[a][b][c][d][e][f]hstack=inputs=6[out]',
    '-map', '[out]',
    join(outDir, 'ry_formal_avatar_strip.png'),
  ]);
  console.log('Built ry_formal_avatar_strip.png');
} finally {
  await browser.close();
}
