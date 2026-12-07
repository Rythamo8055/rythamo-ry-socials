import { chromium } from '/home/rythamo/data/kinetic-typography/node_modules/playwright-core/index.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const htmlUrl = pathToFileURL(join(root, 'code', 'cursive_elevations_board.html')).href;
const manifest = JSON.parse(readFileSync(join(root, 'assets', 'atelier_bold_svgs', 'paths.json'), 'utf8'));
const { paths } = manifest['04B_bold_2_hero'];
const outFile = join(root, 'out', 'cursive_zero_red_elevations_12up.png');

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
}).catch(() => chromium.launch());

try {
  const page = await browser.newPage({ viewport: { width: 2760, height: 2180 } });
  await page.goto(htmlUrl, { waitUntil: 'networkidle' });
  const b64 = await page.evaluate(p => window.RENDER_ELEV(p), paths);
  writeFileSync(outFile, Buffer.from(b64, 'base64'));
  console.log(`Rendered ${outFile}`);
} finally {
  await browser.close();
}
