// Prove the print layout: render every example in every theme on every fixed format,
// print each to PDF in Chromium, and require exactly one page, content that fits, and a
// card of the right size. In the format the example was written for, the text may not
// shrink below 70 %; in the other formats it may shrink to 50 %.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderInfographic } from '../skills/infographic-md/scripts/lib/render.mjs';
import { validate } from '../skills/infographic-md/scripts/lib/validate.mjs';
import { FORMATS, FORMAT_IDS } from '../skills/infographic-md/scripts/lib/formats.mjs';
import { THEME_IDS } from '../skills/infographic-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

const MIN_OWN = 0.7;
const MIN_OTHER = 0.5;
const PX_PER_MM = 96 / 25.4;
const fixed = FORMAT_IDS.filter((f) => !FORMATS[f].fluid);

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    for (const format of fixed) {
      const name = `${path.basename(file, '.json')}-${theme}-${format}`;
      const html = path.join(outDir, `${name}.html`);
      writeFileSync(html, renderInfographic(doc, { theme, format }));
      await openCard(page, html);
      await page.emulateMedia({ media: 'print' });
      const info = await page.evaluate(() => {
        const c = document.querySelector('.ig');
        const r = c.getBoundingClientRect();
        return { fit: document.documentElement.dataset.fit, scale: Number(c.dataset.scale || 0), w: r.width, h: r.height };
      });
      const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
      await page.emulateMedia({ media: 'screen' });
      const pages = countPdfPages(pdf);
      const f = FORMATS[format];
      const wantW = f.unit === 'mm' ? f.w * PX_PER_MM : f.w;
      const wantH = f.unit === 'mm' ? f.h * PX_PER_MM : f.h;
      const sized = Math.abs(info.w - wantW) < 1.5 && Math.abs(info.h - wantH) < 1.5;
      const min = format === (doc.format || 'feed') ? MIN_OWN : MIN_OTHER;
      const ok = pages === 1 && info.fit === 'ok' && info.scale >= min && sized;
      total++;
      if (!ok) failures++;
      if (!ok || format === (doc.format || 'feed')) {
        console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages} page${pages === 1 ? '' : 's'}, fit=${info.fit}, scale=${info.scale}${sized ? '' : `, size ${info.w}x${info.h}`}`);
      }
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print on one page at the right size and a readable scale (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
