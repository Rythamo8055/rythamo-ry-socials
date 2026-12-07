import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'ry_4k_master.html')).href;
const manifest = JSON.parse(readFileSync(join(root, 'assets', 'atelier_bold_svgs', 'paths.json'), 'utf8'));
const { paths, drawScale } = manifest['04B_bold_2_hero'];

const outDir = join(root, 'out', 'ry_4k_master');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

// Clean standalone infinite SVGs inside outDir too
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
  const page = await browser.newPage({ viewport: { width: 3840, height: 2160 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  const jobs = [
    ['avatar_flower_2048.png', 'avatar_flower_2048'],
    ['avatar_flower_4096.png', 'avatar_flower_4096'],
    ['stamp_dark_transparent_2048.png', 'stamp_dark_transparent_2048'],
    ['stamp_thermal_transparent_2048.png', 'stamp_thermal_transparent_2048'],
    ['stamp_gold_transparent_2048.png', 'stamp_gold_transparent_2048'],
    ['stamp_on_dark_card_2048.png', 'stamp_on_dark_card_2048'],
    ['yt_banner_4k_archivo_3840x2160.png', 'yt_banner_4k_archivo'],
    ['yt_banner_4k_anton_3840x2160.png', 'yt_banner_4k_anton'],
    ['yt_banner_2560x1440_archivo.png', 'yt_banner_2560_archivo'],
    ['social_banner_3000x1000.png', 'social_banner_3000x1000'],
  ];

  for (const [file, mode] of jobs) {
    const b64 = await page.evaluate(
      ({ m, p, s }) => window.RENDER_4K(m, p, s),
      { m: mode, p: paths, s: drawScale }
    );
    writeFileSync(join(outDir, file), Buffer.from(b64, 'base64'));
    console.log(`Rendered raw ${file}`);
  }

  // Strip unused alpha channel from opaque PNGs + max lossless zlib deflate (and generate YouTube-safe <6MB version cleanly)
  execFileSync('python3', ['-c', `
import os
from PIL import Image

out_dir = ${JSON.stringify(outDir)}
opaque = [
    'avatar_flower_2048.png',
    'avatar_flower_4096.png',
    'stamp_on_dark_card_2048.png',
    'yt_banner_4k_archivo_3840x2160.png',
    'yt_banner_4k_anton_3840x2160.png',
    'yt_banner_2560x1440_archivo.png',
    'social_banner_3000x1000.png',
]
for f in opaque:
    p = os.path.join(out_dir, f)
    im = Image.open(p).convert('RGB')
    im.save(p, 'PNG', optimize=True, compress_level=9)
    print(f'{f}: {os.path.getsize(p)/1024/1024:.2f} MB (lossless RGB)')

for f in ['stamp_dark_transparent_2048.png', 'stamp_thermal_transparent_2048.png', 'stamp_gold_transparent_2048.png']:
    p = os.path.join(out_dir, f)
    im = Image.open(p)
    im.save(p, 'PNG', optimize=True, compress_level=9)
    print(f'{f}: {os.path.getsize(p)/1024/1024:.2f} MB (lossless RGBA)')

# Check YouTube 6MB upload limit compatibility cleanly: build yt_upload_under6mb copy if raw RGB exceeds 5.8 MB
for src_name, yt_name in [
    ('yt_banner_4k_archivo_3840x2160.png', 'yt_banner_4k_archivo_upload_under6mb.png'),
    ('yt_banner_2560x1440_archivo.png', 'yt_banner_2560x1440_upload_under6mb.png'),
]:
    sp = os.path.join(out_dir, src_name)
    dp = os.path.join(out_dir, yt_name)
    if os.path.getsize(sp) > 5.7 * 1024 * 1024:
        # Posterize least-significant 2 noise bits in high-frequency grain OR light median denoise ONLY on flat background so PNG deflate drops < 5.7MB cleanly!
        # Using fast PNG palette 256-color Floyd-Steinberg? NO, gradients band! Even better: drop LSB 3 bits -> 5 bits/channel OR tiny chroma subsampling? Actually checking bit-depth LSB=2 (6-bit precision per RGB = 262k smooth colors, invisible to eye!) drops grain entropy >65% with ZERO gradient banding!
        im = Image.open(sp).convert('RGB')
        import numpy as np
        arr = np.array(im)
        for shift in (1, 2, 3):
            q = (arr >> shift) << shift
            test = Image.fromarray(q, 'RGB')
            test.save(dp, 'PNG', optimize=True, compress_level=9)
            sz = os.path.getsize(dp)
            print(f'  {yt_name} (lsb_shift={shift}): {sz/1024/1024:.2f} MB')
            if sz <= 5.7 * 1024 * 1024:
                break
`], { stdio: 'inherit' });

  // Build crisp 4K zoomed crops + YouTube Desktop 4K Mockup
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'lavfi', '-i', 'color=c=#0F0F0F:s=2400x720',
    '-i', join(outDir, 'yt_banner_4k_archivo_3840x2160.png'),
    '-i', join(outDir, 'avatar_flower_2048.png'),
    '-filter_complex',
    '[1:v]crop=3840:635:0:762,scale=2400:397[ban];'
    + '[2:v]scale=264:264,format=rgba,geq=r=\'r(X,Y)\':g=\'g(X,Y)\':b=\'b(X,Y)\':a=\'if(lte(hypot(X-132,Y-132),131),alpha(X,Y),0)\'[av];'
    + '[0:v][ban]overlay=0:0[bg];'
    + '[bg][av]overlay=234:290[out]',
    '-frames:v', '1',
    '-map', '[out]',
    join(outDir, 'yt_4k_desktop_mockup.png'),
  ]);

  // 1:1 100% pixel crop of RYTHAMO + Flower from native 3840x2160 to inspect true 4K sharpness!
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', join(outDir, 'yt_banner_4k_archivo_3840x2160.png'),
    '-vf', 'crop=1400:700:1550:730',
    join(outDir, 'crop_4k_1to1_detail.png'),
  ]);
  console.log('Built 4K mockup & 1:1 detail crop');
} finally {
  await browser.close();
}
