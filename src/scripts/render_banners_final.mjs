import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'banners_final_4k.html')).href;
const manifest = JSON.parse(readFileSync(join(root, 'assets', 'atelier_bold_svgs', 'paths.json'), 'utf8'));
const { paths } = manifest['04B_bold_2_hero'];
const avatarPath = join(root, 'out', 'ry_4k_master', 'avatar_flower_2048.png');

const outDir = join(root, 'out', 'ry_banners_final');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const jobs = [
  ['C1_final_4k.png', 'C1_final_4k', 3840, 2160],
  ['C1_social_3000x1000.png', 'C1_social_3000x1000', 3000, 1000],
  ['D2_thermal_slanted_icons_4k.png', 'D2_thermal_slanted_4k', 3840, 2160],
  ['D2_social_3000x1000.png', 'D2_social_3000x1000', 3000, 1000],
];

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 3840, height: 2160 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  for (const [file, mode] of jobs) {
    const b64 = await page.evaluate(
      ({ m, p }) => window.RENDER_FINAL(m, p),
      { m: mode, p: paths }
    );
    writeFileSync(join(outDir, file), Buffer.from(b64, 'base64'));
    console.log(`Rendered raw ${file}`);
  }

  execFileSync('python3', ['-c', `
import os, numpy as np
from PIL import Image

out_dir = ${JSON.stringify(outDir)}
for name in ['C1_final_4k', 'D2_thermal_slanted_icons_4k']:
    p4k = os.path.join(out_dir, f'{name}.png')
    im = Image.open(p4k).convert('RGB')
    im.save(p4k, 'PNG', optimize=True, compress_level=9)
    p2k = os.path.join(out_dir, f'{name.replace("_4k", "_2560x1440")}.png')
    im.resize((2560, 1440), Image.LANCZOS).save(p2k, 'PNG', optimize=True, compress_level=9)
    jp = os.path.join(out_dir, f'{name}_yt_under6mb.jpg')
    im.save(jp, 'JPEG', quality=94, optimize=True)
    # Build clean <6MB PNG for D2 too
    arr = np.array(im)
    if os.path.getsize(p4k) > 5.7 * 1024 * 1024:
        for shift in (1, 2, 3):
            dp = os.path.join(out_dir, f'{name}_yt_under6mb.png')
            Image.fromarray((arr >> shift) << shift, 'RGB').save(dp, 'PNG', optimize=True, compress_level=9)
            if os.path.getsize(dp) <= 5.7 * 1024 * 1024:
                break
    print(f'{name}: 4K={os.path.getsize(p4k)/1024/1024:.2f}MB, JPG={os.path.getsize(jp)/1024/1024:.2f}MB')

for sname in ['C1_social_3000x1000.png', 'D2_social_3000x1000.png']:
    sp = os.path.join(out_dir, sname)
    Image.open(sp).convert('RGB').save(sp, 'PNG', optimize=True, compress_level=9)
    print(f'{sname}: {os.path.getsize(sp)/1024/1024:.2f}MB')
`], { stdio: 'inherit' });

  for (const [base, outName] of [['C1_final_4k.png', 'C1_final_desktop_mockup.png'], ['D2_thermal_slanted_icons_4k.png', 'D2_desktop_mockup.png']]) {
    execFileSync('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-f', 'lavfi', '-i', 'color=c=#0F0F0F:s=2400x680',
      '-i', join(outDir, base),
      '-i', avatarPath,
      '-filter_complex',
      '[1:v]crop=3840:635:0:762,scale=2400:397[ban];'
      + '[2:v]scale=250:250,format=rgba,geq=r=\'r(X,Y)\':g=\'g(X,Y)\':b=\'b(X,Y)\':a=\'if(lte(hypot(X-125,Y-125),124),alpha(X,Y),0)\'[av];'
      + '[0:v][ban]overlay=0:0[bg];'
      + '[bg][av]overlay=220:280[out]',
      '-frames:v', '1',
      '-map', '[out]',
      join(outDir, outName),
    ]);
  }
  console.log('Built C1_final & D2 desktop mockups cleanly!');
} finally {
  await browser.close();
}
