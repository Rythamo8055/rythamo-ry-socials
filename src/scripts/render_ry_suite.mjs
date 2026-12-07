import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'ry_brand_suite.html')).href;
const manifest = JSON.parse(readFileSync(join(root, 'assets', 'atelier_bold_svgs', 'paths.json'), 'utf8'));
const { paths, drawScale } = manifest['04B_bold_2_hero'];

const outDir = join(root, 'out', 'ry_final');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

// Export clean standalone SVG vector files (no flower) alongside PNGs
writeFileSync(
  join(outDir, 'ry_stamp_dark.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 440" width="440" height="440">\n`
  + paths.map((d) => `  <path d="${d}" fill="#090B15"/>`).join('\n')
  + `\n</svg>\n`
);
writeFileSync(
  join(outDir, 'ry_stamp_gold.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 440" width="440" height="440">\n`
  + paths.map((d) => `  <path d="${d}" fill="#FFE08A"/>`).join('\n')
  + `\n</svg>\n`
);

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  const jobs = [
    ['avatar_flower_1024.png', 'avatar_flower'],
    ['stamp_dark_transparent.png', 'stamp_dark_transparent'],
    ['stamp_thermal_transparent.png', 'stamp_thermal_transparent'],
    ['stamp_gold_transparent.png', 'stamp_gold_transparent'],
    ['stamp_on_dark_card.png', 'stamp_on_dark_card'],
    ['yt_banner_anton_2560x1440.png', 'yt_banner_anton'],
    ['yt_banner_archivo_2560x1440.png', 'yt_banner_archivo'],
    ['social_banner_1500x500.png', 'social_banner_1500x500'],
  ];

  for (const [file, mode] of jobs) {
    const b64 = await page.evaluate(
      ({ m, p, s }) => window.RENDER_SUITE(m, p, s),
      { m: mode, p: paths, s: drawScale }
    );
    writeFileSync(join(outDir, file), Buffer.from(b64, 'base64'));
    console.log(`Rendered ${file}`);
  }

  // Build stamps_4up checkerboard comparison (first 3 on light/dark preview tiles + on_dark_card)
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'lavfi', '-i', 'color=c=#F4EFE6:s=512x512',
    '-f', 'lavfi', '-i', 'color=c=#090B15:s=512x512',
    '-f', 'lavfi', '-i', 'color=c=#141826:s=512x512',
    '-i', join(outDir, 'stamp_dark_transparent.png'),
    '-i', join(outDir, 'stamp_thermal_transparent.png'),
    '-i', join(outDir, 'stamp_gold_transparent.png'),
    '-i', join(outDir, 'stamp_on_dark_card.png'),
    '-filter_complex',
    '[3:v]scale=512:512[s0];[4:v]scale=512:512[s1];[5:v]scale=512:512[s2];[6:v]scale=512:512[s3];'
    + '[0:v][s0]overlay=0:0[p0];[1:v][s1]overlay=0:0[p1];[2:v][s2]overlay=0:0[p2];'
    + '[p0][p1]hstack=inputs=2[top];[p2][s3]hstack=inputs=2[bot];[top][bot]vstack=inputs=2[out]',
    '-frames:v', '1',
    '-map', '[out]',
    join(outDir, 'stamps_4up.png'),
  ]);
  console.log('Built stamps_4up.png');

  // Build YouTube channel desktop banner strip + avatar mockup for both banner candidates!
  for (const variant of ['anton', 'archivo']) {
    const bannerIn = join(outDir, `yt_banner_${variant}_2560x1440.png`);
    const mockupOut = join(outDir, `yt_mockup_${variant}.png`);
    execFileSync('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-f', 'lavfi', '-i', 'color=c=#0F0F0F:s=1600x480',
      '-i', bannerIn,
      '-i', join(outDir, 'avatar_flower_1024.png'),
      '-filter_complex',
      '[1:v]crop=2560:423:0:508,scale=1600:264[ban];'
      + '[2:v]scale=176:176,format=rgba,geq=r=\'r(X,Y)\':g=\'g(X,Y)\':b=\'b(X,Y)\':a=\'if(lte(hypot(X-88,Y-88),87),alpha(X,Y),0)\'[av];'
      + '[0:v][ban]overlay=0:0[bg];'
      + '[bg][av]overlay=156:194[out]',
      '-frames:v', '1',
      '-map', '[out]',
      mockupOut,
    ]);
    console.log(`Built ${mockupOut}`);
  }
} finally {
  await browser.close();
}
