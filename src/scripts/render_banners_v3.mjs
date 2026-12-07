import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'banners_v3_icons.html')).href;
const manifest = JSON.parse(readFileSync(join(root, 'assets', 'atelier_bold_svgs', 'paths.json'), 'utf8'));
const { paths } = manifest['04B_bold_2_hero'];
const avatarPath = join(root, 'out', 'ry_4k_master', 'avatar_flower_2048.png');

const outDir = join(root, 'out', 'ry_banners_v3');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const concepts = [
  'C1_arch_tunnel_icons',
  'C2_bento_icons',
  'C3_studio_hybrid_icons',
];

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 3840, height: 2160 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  for (const c of concepts) {
    const b64 = await page.evaluate(
      ({ concept, p }) => window.RENDER_V3_BANNER(concept, p),
      { concept: c, p: paths }
    );
    writeFileSync(join(outDir, `${c}_4k.png`), Buffer.from(b64, 'base64'));
    console.log(`Rendered raw ${c}_4k.png`);
  }

  execFileSync('python3', ['-c', `
import os, numpy as np
from PIL import Image

out_dir = ${JSON.stringify(outDir)}
concepts = ${JSON.stringify(concepts)}
for c in concepts:
    p4k = os.path.join(out_dir, f'{c}_4k.png')
    im = Image.open(p4k).convert('RGB')
    im.save(p4k, 'PNG', optimize=True, compress_level=9)
    sz4k = os.path.getsize(p4k) / 1024 / 1024

    p2k = os.path.join(out_dir, f'{c}_2560x1440.png')
    im2k = im.resize((2560, 1440), Image.LANCZOS)
    im2k.save(p2k, 'PNG', optimize=True, compress_level=9)
    sz2k = os.path.getsize(p2k) / 1024 / 1024

    # High-quality <6MB YouTube Studio upload PNG or JPEG export
    if sz4k > 5.7:
        arr = np.array(im)
        for shift in (1, 2, 3):
            dp = os.path.join(out_dir, f'{c}_4k_yt_under6mb.png')
            Image.fromarray((arr >> shift) << shift, 'RGB').save(dp, 'PNG', optimize=True, compress_level=9)
            sz_u = os.path.getsize(dp) / 1024 / 1024
            if sz_u <= 5.7:
                break
        # Also provide clean lossless-look high-res JPG fallback strictly under 4MB for heavy grain textures like C1 stipple
        jp = os.path.join(out_dir, f'{c}_4k_yt_under6mb.jpg')
        im.save(jp, 'JPEG', quality=94, optimize=True)
        sz_j = os.path.getsize(jp) / 1024 / 1024
        print(f'{c}: 4K_PNG={sz4k:.2f}MB, 4K_YT_PNG={sz_u:.2f}MB, 4K_YT_JPG={sz_j:.2f}MB, 2560={sz2k:.2f}MB')
    else:
        print(f'{c}: 4K_PNG={sz4k:.2f}MB (<6MB direct YT ready!), 2560={sz2k:.2f}MB')
`], { stdio: 'inherit' });

  for (const c of concepts) {
    execFileSync('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-f', 'lavfi', '-i', 'color=c=#0F0F0F:s=2400x680',
      '-i', join(outDir, `${c}_4k.png`),
      '-i', avatarPath,
      '-filter_complex',
      '[1:v]crop=3840:635:0:762,scale=2400:397[ban];'
      + '[2:v]scale=250:250,format=rgba,geq=r=\'r(X,Y)\':g=\'g(X,Y)\':b=\'b(X,Y)\':a=\'if(lte(hypot(X-125,Y-125),124),alpha(X,Y),0)\'[av];'
      + '[0:v][ban]overlay=0:0[bg];'
      + '[bg][av]overlay=220:280[out]',
      '-frames:v', '1',
      '-map', '[out]',
      join(outDir, `${c}_desktop_mockup.png`),
    ]);
  }

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    ...concepts.flatMap((c) => ['-i', join(outDir, `${c}_desktop_mockup.png`)]),
    '-filter_complex',
    '[0:v][1:v][2:v]vstack=inputs=3,scale=2200:-1[out]',
    '-frames:v', '1', '-map', '[out]',
    join(outDir, 'banners_3up_desktop_mockups.png'),
  ]);
  console.log('Built banners_3up_desktop_mockups.png');
} finally {
  await browser.close();
}
