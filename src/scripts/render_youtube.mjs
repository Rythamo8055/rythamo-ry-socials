import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'youtube_kit.html')).href;
const outDir = join(root, 'out', 'youtube');
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  for (const k of ['R1_extruded', 'R2_geometric', 'R3_knockout', 'R4_frosted_prism', 'youtube_banner', 'youtube_watermark']) {
    const b64 = await page.evaluate((key) => window.RENDER_ITEM(key), k);
    writeFileSync(join(outDir, `${k}.png`), Buffer.from(b64, 'base64'));
    console.log(`Rendered ${k}.png`);
  }

  // 2x2 Avatar Ideas Comparison Grid
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', join(outDir, 'R1_extruded.png'),
    '-i', join(outDir, 'R2_geometric.png'),
    '-i', join(outDir, 'R3_knockout.png'),
    '-i', join(outDir, 'R4_frosted_prism.png'),
    '-filter_complex',
    '[0:v][1:v]hstack=inputs=2[top];[2:v][3:v]hstack=inputs=2[bot];[top][bot]vstack=inputs=2,scale=1600:-1[out]',
    '-map', '[out]',
    join(outDir, 'R_ideas_4up.png'),
  ]);

  // Safe-zone preview guide on youtube_banner (draws green dashed Desktop strip & cyan Mobile Safe Box!)
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', join(outDir, 'youtube_banner.png'),
    '-vf',
    'drawbox=x=0:y=508:w=2560:h=423:color=yellow@0.55:t=4,' +
    'drawbox=x=507:y=508:w=1546:h=423:color=cyan@0.85:t=6,scale=1920:-1',
    join(outDir, 'youtube_safezone_guide.png'),
  ]);
  console.log('Built R_ideas_4up.png and youtube_safezone_guide.png');
} finally {
  await browser.close();
}
