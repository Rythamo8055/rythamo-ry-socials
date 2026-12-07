import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'banners_m3_outline_shapes_4k.html')).href;
const manifest = JSON.parse(readFileSync(join(root, 'assets', 'atelier_bold_svgs', 'paths.json'), 'utf8'));
const { paths } = manifest['04B_bold_2_hero'];

const outDir = join(root, 'out', 'ry_banners_m3_outlines');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const shapes = [
  ['M1_slanted',   'M1 · M3 Slanted Frame'],
  ['M2_squircle',  'M2 · M3 Squircle Frame'],
  ['M3_capsule',   'M3 · M3 Capsule Pill'],
  ['M4_arch_dome', 'M4 · M3 Arch Dome + Rings'],
];

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 3840, height: 2160 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });

  for (const [shapeKey] of shapes) {
    for (const base of ['C1', 'D2']) {
      const file = `${base}_${shapeKey}_08E4_4k.png`;
      const b64 = await page.evaluate(
        ({ b, s, c, p }) => window.RENDER_OUTLINE_BANNER(b, s, c, p),
        { b: base, s: shapeKey, c: '08-E4', p: paths }
      );
      writeFileSync(join(outDir, file), Buffer.from(b64, 'base64'));
      console.log(`Rendered ${file}`);
    }
  }

  // Also render #2 favorite 01-E1 on M1_slanted & M2_squircle so user sees E1 too!
  for (const [base, shapeKey] of [['C1', 'M2_squircle'], ['D2', 'M1_slanted']]) {
    const file = `${base}_${shapeKey}_01E1_4k.png`;
    const b64 = await page.evaluate(
      ({ b, s, c, p }) => window.RENDER_OUTLINE_BANNER(b, s, c, p),
      { b: base, s: shapeKey, c: '01-E1', p: paths }
    );
    writeFileSync(join(outDir, file), Buffer.from(b64, 'base64'));
    console.log(`Rendered ${file}`);
  }

  execFileSync('python3', ['-c', `
import os, glob, numpy as np
from PIL import Image, ImageDraw

out_dir = ${JSON.stringify(outDir)}
shapes = ${JSON.stringify(shapes)}

for p4k in sorted(glob.glob(os.path.join(out_dir, '*_4k.png'))):
    im = Image.open(p4k).convert('RGB')
    im.save(p4k, 'PNG', optimize=True, compress_level=6)
    p2k = p4k.replace('_4k.png', '_2560x1440.png')
    im.resize((2560, 1440), Image.LANCZOS).save(p2k, 'PNG', optimize=True, compress_level=6)
    jp = p4k.replace('_4k.png', '_4k_yt_under6mb.jpg')
    im.save(jp, 'JPEG', quality=94, optimize=True)
    name = os.path.basename(p4k)
    if name.startswith('D2_') and os.path.getsize(p4k) > 5.7 * 1024 * 1024:
        arr = np.array(im)
        for shift in (1, 2, 3):
            dp = p4k.replace('_4k.png', '_4k_yt_under6mb.png')
            Image.fromarray((arr >> shift) << shift, 'RGB').save(dp, 'PNG', compress_level=6)
            if os.path.getsize(dp) <= 5.7 * 1024 * 1024:
                break
    print(f'{name}: 4K={os.path.getsize(p4k)/1024/1024:.2f}MB | 2K={os.path.getsize(p2k)/1024/1024:.2f}MB | JPG={os.path.getsize(jp)/1024/1024:.2f}MB')

# Build crisp 8-up comparison sheet (C1 left, D2 right across M1..M4 hollow outline shapes)
tw, th, pad = 1280, 720, 40
sheet = Image.new('RGB', (tw * 2 + pad * 3, th * 4 + pad * 5 + 80), (9, 11, 21))
d = ImageDraw.Draw(sheet)
d.text((pad, 32), 'Hollow M3 Shape Borders (Zero Black Slab · 08-E4 Sweety Rasty): C1 (Mezzotint) vs D2 (Thermal)', fill=(255, 224, 138))
for r, (sKey, sLabel) in enumerate(shapes):
    for c, base in enumerate(['C1', 'D2']):
        im = Image.open(os.path.join(out_dir, f'{base}_{sKey}_08E4_2560x1440.png')).resize((tw, th), Image.LANCZOS)
        x = pad + c * (tw + pad)
        y = 76 + pad + r * (th + pad)
        sheet.paste(im, (x, y))
        d.rounded_rectangle([x + 18, y + 18, x + 390, y + 60], radius=10, fill=(10, 12, 24))
        d.text((x + 34, y + 32), f'{base}  ·  {sLabel}', fill=(255, 226, 59))
sheet.save(os.path.join(out_dir, 'm3_outline_shapes_8up.png'), 'PNG', compress_level=6)
print('Saved m3_outline_shapes_8up.png')
`], { stdio: 'inherit' });
} finally {
  await browser.close();
}
