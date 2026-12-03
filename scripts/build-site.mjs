// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>.html       every example, in the theme and format it was written for
//   site/examples/<example>-web.html   the same example as a responsive web page with data tables
//   site/shots/<example>.jpg           a screenshot of each example, exactly as it prints
//   site/sitemap.xml                   the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderInfographic } from '../skills/infographic-md/scripts/lib/render.mjs';
import { validate } from '../skills/infographic-md/scripts/lib/validate.mjs';

const SITE_URL = 'https://isatimur.github.io/infographic-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  writeFileSync(path.join(exDir, `${name}.html`), renderInfographic(doc));
  writeFileSync(path.join(exDir, `${name}-web.html`), renderInfographic(doc, { format: 'web' }));
  pages.push(name, `${name}-web`);
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${p}.html</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1300, height: 1000 }, deviceScaleFactor: 1 });
  for (const file of examples) {
    const name = path.basename(file, '.json');
    await openCard(page, path.join(exDir, `${name}.html`));
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${name}: the content does not fit the page`);
    await (await page.$('.ig')).screenshot({ path: path.join(shotDir, `${name}.jpg`), type: 'jpeg', quality: 88 });
    console.log(`shot site/shots/${name}.jpg`);
  }
  await browser.close();
}
