// Engine tests: validation, number formatting, rendering, text version, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, BLOCK_TYPES, TOP_FIELDS, MAX_POINTS } from '../skills/infographic-md/scripts/lib/validate.mjs';
import { renderInfographic, renderPreview } from '../skills/infographic-md/scripts/lib/render.mjs';
import { notesToHtml, textDir, langDir, esc } from '../skills/infographic-md/scripts/lib/text.mjs';
import { formatText, formatHtml, decimalsOf } from '../skills/infographic-md/scripts/lib/numbers.mjs';
import { FORMATS, FORMAT_IDS } from '../skills/infographic-md/scripts/lib/formats.mjs';
import { ICON_IDS, iconSvg } from '../skills/infographic-md/scripts/lib/icons.mjs';
import { THEMES, THEME_IDS } from '../skills/infographic-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const big = { type: 'bigNumber', value: 5, label: 'things' };
const base = { title: 'Things', source: 'Test data', blocks: [big] };
const errs = (doc) => validate(doc).errors.join(' | ');

test('there are at least five examples, one in Portuguese, and every one is valid and flagged fictional', () => {
  assert.ok(examples.length >= 5);
  assert.ok(examples.some((f) => load(f).lang?.startsWith('pt')));
  for (const f of examples) {
    const doc = load(f);
    assert.deepEqual(validate(doc).errors, [], f);
    const flag = `${doc.source || ''} ${doc.footer || ''} ${doc.kicker || ''}`;
    assert.match(flag, /fictional|fictícia|fictícios|Invented|inventados/i, `${f} must say its data is invented`);
  }
});

test('the examples cover every block type, every theme as a default, and several formats', () => {
  const types = new Set();
  const themes = new Set();
  const formats = new Set();
  for (const f of examples) {
    const doc = load(f);
    themes.add(doc.theme);
    formats.add(doc.format);
    for (const b of doc.blocks) types.add(b.type);
  }
  for (const t of ['bigNumber', 'comparison', 'isotype', 'bar', 'column', 'donut', 'line', 'timeline', 'locations', 'callout']) assert.ok(types.has(t), `no example uses ${t}`);
  assert.deepEqual([...themes].sort(), [...THEME_IDS].sort());
  assert.ok(formats.size >= 4);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(errs({ blocks: [big], source: 's' }), /"title" is required/);
  assert.match(errs({ title: 'x', source: 's' }), /"blocks" is required/);
  assert.match(errs({ ...base, blocks: [] }), /at least one block/);
  assert.match(errs({ ...base, colour: 'red' }), /unknown field "colour"/);
  assert.match(errs({ ...base, title: 'x'.repeat(121) }), /121 characters; the limit is 120/);
  assert.match(errs({ ...base, theme: 'neon' }), /"theme" is "neon"/);
  assert.match(errs({ ...base, format: 'a5' }), /"format" is "a5"/);
  assert.match(errs({ ...base, lang: 'english!' }), /"lang"/);
  assert.match(errs({ ...base, footer: 5 }), /"footer" must be text/);
  assert.match(errs([]), /one JSON object/);
  assert.match(errs(null), /one JSON object/);
  assert.match(errs({ ...base, blocks: [{ type: 'pie' }] }), /"type" is "pie"/);
  assert.match(errs({ ...base, blocks: [{ ...big, colour: 1 }] }), /unknown field "colour"/);
  assert.equal(validate({ ...base, blocks: Array(11).fill(big) }).warnings.length, 1);
  assert.match(errs({ ...base, blocks: Array(17).fill(big) }), /limit is 16/);
});

test('validate: numbers are JSON numbers and need a source or ownData', () => {
  assert.match(errs({ ...base, blocks: [{ ...big, value: '4,120' }] }), /must be a JSON number, not text/);
  assert.match(errs({ ...base, blocks: [{ ...big, value: Infinity }] }), /JSON number/);
  const noSource = { title: 'T', blocks: [big] };
  assert.match(errs(noSource), /needs a "source" line/);
  assert.match(errs({ ...noSource, source: '   ' }), /needs a "source" line/);
  assert.deepEqual(validate({ ...noSource, ownData: true }).errors, []);
  assert.match(errs({ ...noSource, ownData: 'yes' }), /"ownData" must be true or false/);
  // Text-only documents need no source.
  assert.deepEqual(validate({ title: 'T', blocks: [{ type: 'quote', text: 'Hello' }, { type: 'timeline', steps: [{ title: 'a' }, { title: 'b' }] }] }).errors, []);
  // A location with a value counts as a number; without one it does not.
  assert.match(errs({ title: 'T', blocks: [{ type: 'locations', items: [{ name: 'A', value: 3 }] }] }), /needs a "source"/);
  assert.deepEqual(validate({ title: 'T', blocks: [{ type: 'locations', items: [{ name: 'A' }] }] }).errors, []);
});

test('validate: block rules', () => {
  const doc = (b) => ({ ...base, blocks: [b] });
  assert.match(errs(doc({ type: 'isotype', n: 11, of: 10, icon: 'person', label: 'x' })), /more than "of"/);
  assert.match(errs(doc({ type: 'isotype', n: 1, of: 101, icon: 'person', label: 'x' })), /limit is 100 icons/);
  assert.match(errs(doc({ type: 'isotype', n: 1.5, of: 10, icon: 'person', label: 'x' })), /whole number/);
  assert.match(errs(doc({ type: 'isotype', n: 1, of: 10, icon: 'dragon', label: 'x' })), /"icon" is "dragon"/);
  assert.match(errs(doc({ type: 'comparison', items: [{ label: 'a', value: 1 }] })), /at least 2 items/);
  assert.match(errs(doc({ type: 'comparison', items: [{ label: 'a', value: -1 }, { label: 'b', value: 2 }] })), /0 or more/);
  assert.match(errs(doc({ type: 'bar', title: 'T', data: [{ label: 'a', value: 1 }], format: 'currency' })), /needs a "currency" code/);
  assert.match(errs(doc({ type: 'bar', title: 'T', data: [{ label: 'a', value: 1 }], currency: 'EUR' })), /only applies/);
  assert.match(errs(doc({ type: 'bar', data: [{ label: 'a', value: 1 }] })), /"title" is required/);
  assert.match(errs(doc({ type: 'bar', title: 'T', data: Array(13).fill({ label: 'a', value: 1 }) })), /limit is 12/);
  assert.match(errs(doc({ type: 'donut', title: 'T', data: [{ label: 'a', value: 0 }, { label: 'b', value: 0 }] })), /add up to zero/);
  assert.match(errs(doc({ type: 'donut', title: 'T', data: [{ label: 'a', value: -1 }, { label: 'b', value: 3 }] })), /0 or more/);
  assert.match(errs(doc({ type: 'line', title: 'T', data: [{ label: 'a', value: 1 }] })), /at least 2/);
  assert.match(errs(doc({ type: 'line', title: 'T', data: [{ label: 'a', value: 5 }, { label: 'b', value: 8 }], yMin: 6 })), /axis must start at or below/);
  assert.deepEqual(validate(doc({ type: 'line', title: 'T', data: [{ label: 'a', value: 5 }, { label: 'b', value: 8 }], yMin: 4 })).errors, []);
  assert.match(errs(doc({ type: 'timeline', steps: [{ title: 'one' }] })), /at least 2/);
  assert.match(errs(doc({ type: 'quote' })), /"text" is required/);
  for (const k of Object.keys(MAX_POINTS)) assert.ok(MAX_POINTS[k] >= 6);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base, kicker: '🌱'.repeat(40) }).errors, []);
  assert.equal(validate({ ...base, kicker: '🌱'.repeat(41) }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/infographic-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/infographic-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/infographic-md.schema.json to skills/infographic-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.format.enum, FORMAT_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  assert.deepEqual(Object.keys(schema.properties).sort(), [...TOP_FIELDS].sort());
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
  const refs = schema.properties.blocks.items.oneOf.map((o) => o.$ref.split('/').pop());
  assert.deepEqual(refs.sort(), [...BLOCK_TYPES].sort());
  assert.deepEqual(schema.$defs.isotype.properties.icon.enum, ICON_IDS);
  for (const [t, max] of Object.entries(MAX_POINTS)) assert.equal(schema.$defs[`chart-${t}`].properties.data.maxItems, max, t);
});

test('number formats follow the locale and never round on their own', () => {
  assert.equal(formatText(4120, { decimals: 0 }, 'en'), '4,120');
  assert.match(formatText(12480, { decimals: 0 }, 'pt-PT'), /^12\s480$/);
  assert.equal(formatText(14.5, { format: 'percent', decimals: 1 }, 'pt-PT').replace(/\s/g, ''), '14,5%');
  assert.equal(formatText(42, { format: 'percent', decimals: 0 }, 'en'), '42%');
  assert.equal(formatText(1.8, { decimals: 1, unit: 't' }, 'en'), '1.8 t');
  assert.equal(formatText(1234567, { format: 'compact' }, 'en'), '1.2M');
  assert.equal(formatText(4120, { format: 'currency', currency: 'EUR', decimals: 0 }, 'en'), '€4,120');
  assert.equal(formatText(1234.5, { decimals: 1 }, 'de'), '1.234,5');
  assert.equal(decimalsOf(12.5), 1);
  assert.equal(decimalsOf(3), 0);
  assert.equal(formatText(5, { decimals: 0 }, 'not a locale!'), '5', 'a bad locale falls back to English');
  assert.match(formatHtml(14.5, { format: 'percent', decimals: 1 }, 'en'), /14\.5<span class="ig-u">%<\/span>/);
});

test('notes: paragraphs, lists and line breaks', () => {
  const html = notesToHtml('First line\nsecond line\n\n- one\n- two\n\nLast.');
  assert.equal(html, '<p dir="auto">First line<br>second line</p>\n<ul><li dir="auto">one</li><li dir="auto">two</li></ul>\n<p dir="auto">Last.</p>');
  assert.equal(notesToHtml('a\r\n\r\nb'), '<p dir="auto">a</p>\n<p dir="auto">b</p>');
  assert.equal(notesToHtml(''), '');
});

test('icons: every id has drawn shapes', () => {
  assert.ok(ICON_IDS.length >= 10);
  for (const id of ICON_IDS) assert.match(iconSvg(id), /<(path|circle)/);
  assert.throws(() => iconSvg('dragon'), /unknown icon/);
});

test('render: one graphic, the right page rule, theme CSS, fit script, for every theme and format', () => {
  const doc = load(examples[0]);
  for (const theme of THEME_IDS) {
    for (const format of FORMAT_IDS) {
      const html = renderInfographic(doc, { theme, format });
      const f = FORMATS[format];
      const rule = f.fluid ? '@page{size:A4;margin:12mm}' : `@page{size:${f.w}${f.unit} ${f.h}${f.unit};margin:0}`;
      assert.ok(html.includes(rule), `${theme}/${format}: ${rule}`);
      assert.equal((html.match(/<article class="ig /g) || []).length, 1);
      assert.match(html, new RegExp(`class="ig theme-${theme} fmt-${format}"`));
      assert.match(html, /data-fit="pending"/);
      assert.ok(html.includes(`<title>${esc(doc.title)}</title>`));
    }
  }
});

test('render: the document sets theme and format; options override; unknown ones throw', () => {
  const doc = { ...base, theme: 'bold', format: 'story' };
  assert.match(renderInfographic(doc), /theme-bold fmt-story/);
  assert.match(renderInfographic(doc, { theme: 'swiss', format: 'a4' }), /theme-swiss fmt-a4/);
  assert.throws(() => renderInfographic(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderInfographic(base, { format: 'a5' }), /unknown format/);
  assert.doesNotMatch(renderInfographic(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderInfographic(base), /fonts\.googleapis/);
});

test('render: the source line, or the own-data line, sits in the footer', () => {
  assert.match(renderInfographic(base), /<p class="ig-source" dir="auto"><b>Source:<\/b> Test data<\/p>/);
  assert.match(renderInfographic({ title: 'T', ownData: true, blocks: [big] }), /The figures are the author&#39;s own data\./);
  assert.match(renderInfographic({ ...base, source: 'Source: Stats Office' }), /<p class="ig-source" dir="auto">Source: Stats Office<\/p>/);
  assert.match(renderInfographic({ ...base, lang: 'pt-PT' }), /<b>Fonte:<\/b>/);
});

test('accessible text version: every chart has a data table with the same numbers', () => {
  const doc = load('library-year.json');
  const html = renderInfographic(doc);
  const text = html.slice(html.indexOf('class="ig-textver"'));
  assert.match(text, /<h2[^>]*>Text version: /);
  assert.match(html, /<a class="ig-skip" href="#ig0-text">/);
  const chartCount = doc.blocks.filter((b) => ['bar', 'column', 'donut', 'line'].includes(b.type)).length;
  assert.equal((text.match(/<table/g) || []).length, chartCount);
  assert.match(text, /<th scope="row" dir="auto">Jun<\/th><td class="num">4,560<\/td>/);
  assert.match(text, /<th scope="col" class="num">Share<\/th>/);
  assert.match(text, /Highest: Jun \(4,560\)\. Lowest: Feb \(2,980\)\./);
  // Every svg is an image with a title and a description.
  const svgs = html.match(/<svg [^>]*>/g) || [];
  assert.ok(svgs.length >= chartCount);
  for (const s of svgs) assert.match(s, /role="img"/);
  assert.equal((html.match(/<title id="[^"]+-t">/g) || []).length, svgs.length);
  assert.match(html, /<h1 class="ig-title" id="ig0-title"/);
});

test('preview: one card per theme, with labels, and no text version', () => {
  const html = renderPreview(base);
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base, { themes: ['bold'] }).match(/<figure/g) || []).length, 1);
  assert.doesNotMatch(html, /ig-textver"/);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = {
    title: 'استخدام المياه في المنزل',
    ownData: true,
    lang: 'ar',
    blocks: [
      { type: 'bigNumber', value: 118, label: 'لتر لكل شخص' },
      { type: 'bar', title: 'حسب الاستخدام', data: [{ label: 'الاستحمام', value: 46 }, { label: 'المطبخ', value: 14 }] },
    ],
  };
  assert.deepEqual(validate(doc).errors, []);
  const html = renderInfographic(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="ig-title" id="ig0-title" dir="auto">استخدام المياه في المنزل<\/h1>/);
  assert.match(html, /الاستحمام/);
  const jp = renderInfographic({ title: '種の交換会', source: '例', blocks: [{ type: 'bigNumber', value: 3, label: '参加者' }] });
  assert.match(jp, /種の交換会/);
  assert.match(jp, /<html lang="en" dir="ltr"/);
  const ru = renderInfographic({ title: 'Водопотребление', ownData: true, lang: 'ru', blocks: [{ type: 'bigNumber', value: 1234.5, label: 'литров' }] });
  assert.match(ru, /1\s234,5/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 1);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  // No two themes share a type pairing.
  const pairs = THEME_IDS.map((id) => THEMES[id].fonts.join('|'));
  assert.equal(new Set(pairs).size, THEME_IDS.length);
});
