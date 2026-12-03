// Optional PDF export. Uses Playwright only when it is already installed;
// the engine never depends on it.

import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/** Find Playwright: PLAYWRIGHT_PATH, a local install, or a global one. Null when absent. */
export function findPlaywright() {
  const require = createRequire(path.join(process.cwd(), 'noop.js'));
  const globalModules = path.join(path.dirname(path.dirname(process.execPath)), 'lib', 'node_modules');
  const candidates = [
    process.env.PLAYWRIGHT_PATH,
    'playwright',
    path.join(globalModules, 'playwright'),
    path.join(globalModules, '@playwright/cli/node_modules/playwright'),
  ].filter(Boolean);
  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch {
      /* try the next one */
    }
  }
  return null;
}

/** Count pages in a PDF buffer. */
export function countPdfPages(buf) {
  return (buf.toString('latin1').match(/\/Type\s*\/Page(?![a-z])/g) || []).length;
}

/** Screenshot the infographic in an HTML file to PNG at its exact size (times `scale`). */
export async function htmlToPng(htmlFile, pngFile, { scale = 1 } = {}) {
  const pw = findPlaywright();
  if (!pw) {
    throw new Error(
      'PNG export needs Playwright, which is not installed. Open the HTML file in a browser and take a screenshot, ' +
        'or run: npm i -D playwright && npx playwright install chromium',
    );
  }
  const browser = await pw.chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: scale });
    await page.goto(pathToFileURL(path.resolve(htmlFile)).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => document.documentElement.dataset.fit !== 'pending');
    const card = await page.$('.ig');
    if (!card) throw new Error(`${htmlFile} holds no infographic (no .ig element); render it with this tool first`);
    const box = await card.boundingBox();
    await page.setViewportSize({ width: Math.ceil(box.width) + 80, height: 900 });
    await page.waitForFunction(() => document.documentElement.dataset.fit !== 'pending');
    await (await page.$('.ig')).screenshot({ path: pngFile, type: 'png' });
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    return { width: Math.round(box.width * scale), height: Math.round(box.height * scale), fit };
  } finally {
    await browser.close();
  }
}

/** Print an HTML file to PDF at the page size from its @page rule. */
export async function htmlToPdf(htmlFile, pdfFile) {
  const pw = findPlaywright();
  if (!pw) {
    throw new Error(
      'PDF export needs Playwright, which is not installed. Open the HTML file in a browser and print to PDF ' +
        '(margins: none, background graphics: on), or run: npm i -D playwright && npx playwright install chromium',
    );
  }
  const browser = await pw.chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.resolve(htmlFile)).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    const buf = await page.pdf({ path: pdfFile, preferCSSPageSize: true, printBackground: true });
    return { pages: countPdfPages(buf) };
  } finally {
    await browser.close();
  }
}
