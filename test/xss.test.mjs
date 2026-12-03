// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field of every block, in every theme and format;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderInfographic, renderPreview } from '../skills/infographic-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/infographic-md/scripts/themes/index.mjs';
import { FORMAT_IDS } from '../skills/infographic-md/scripts/lib/formats.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '</text></svg><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A document with `s` in every text field of every block type. */
function hostile(s) {
  const pts = [{ label: s, value: 3 }, { label: s, value: 5 }];
  return {
    title: s, subtitle: s, kicker: s, source: s, footer: s,
    blocks: [
      { type: 'bigNumber', value: 4120, label: s, note: s, unit: s.slice(0, 12) },
      { type: 'comparison', title: s, items: [{ label: s, value: 3, note: s }, { label: s, value: 5 }] },
      { type: 'isotype', title: s, n: 3, of: 10, icon: 'person', label: s, note: s },
      ...['bar', 'column', 'donut', 'line'].map((type) => ({ type, title: s, data: pts, note: s })),
      { type: 'timeline', title: s, steps: [{ title: s, text: s, when: s }, { title: s }] },
      { type: 'locations', title: s, items: [{ name: s, detail: s, value: 2 }] },
      { type: 'quote', text: s, by: s, role: s },
      { type: 'callout', title: s, text: s },
      { type: 'text', title: s, text: s },
    ],
  };
}

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe|object|embed)\b/i, `${label}: injected tag`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    // javascript: inside a quoted attribute value is text, as in <meta content="...">; only a URL attribute is a risk.
    for (const [, name, value] of tag.matchAll(/\s([\w:-]+)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/g)) {
      if (/^(href|src|action|formaction|xlink:href)$/i.test(name)) assert.doesNotMatch(value.replace(/^["']/, ''), /^\s*javascript:/i, `${label}: javascript: URL in ${tag.slice(0, 80)}`);
    }
  }
  assert.doesNotMatch(html, /<script>alert/i, `${label}: injected script`);
}

test('attack strings in every field, theme and format are escaped', () => {
  for (const attack of ATTACKS) {
    const doc = hostile(attack);
    for (const theme of THEME_IDS) {
      for (const format of FORMAT_IDS) assertSafe(renderInfographic(doc, { theme, format }), `${theme}/${format}: ${attack}`);
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderInfographic({ title: 'T', ownData: true, blocks: [{ type: 'bigNumber', value: 1, label: 'x' }], lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('currency and unit text cannot inject markup', () => {
  const html = renderInfographic({ title: 'T', ownData: true, blocks: [{ type: 'bigNumber', value: 1, label: 'x', unit: '<i onclick=1>' }] });
  assertSafe(html, 'unit');
  assert.match(html, /&lt;i onclick=1&gt;/);
});

test('preview escapes too', () => {
  assertSafe(renderPreview(hostile(ATTACKS[1])), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 150;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = hostile(text(10));
    doc.title = text(12);
    doc.subtitle = text(20);
    const theme = THEME_IDS[i % THEME_IDS.length];
    const format = FORMAT_IDS[i % FORMAT_IDS.length];
    try {
      assertSafe(renderInfographic(doc, { theme, format }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, title ${JSON.stringify(doc.title)})`;
      throw e;
    }
  }
});
