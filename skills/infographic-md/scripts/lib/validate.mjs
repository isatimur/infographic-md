// Validate an infographic document. Zero dependencies: this mirrors
// schema/infographic-md.schema.json, and test/engine.test.mjs keeps the two in step.
// Rules the schema cannot say are checked here: a source line whenever numbers
// appear, no negative comparison values, a donut with a positive total, and so on.

import { THEME_IDS } from '../themes/index.mjs';
import { FORMAT_IDS } from './formats.mjs';
import { ICON_IDS } from './icons.mjs';
import { NUMBER_FORMATS } from './numbers.mjs';
import { charCount } from './text.mjs';

export const LIMITS = { title: 120, subtitle: 240, kicker: 40, source: 240, footer: 120 };
export const REQUIRED = ['title', 'blocks'];
export const TOP_FIELDS = ['$schema', 'title', 'subtitle', 'kicker', 'source', 'ownData', 'footer', 'theme', 'format', 'lang', 'blocks'];
export const BLOCK_TYPES = ['bigNumber', 'comparison', 'isotype', 'bar', 'column', 'donut', 'line', 'timeline', 'locations', 'quote', 'callout', 'text'];
export const CHART_TYPES = ['bar', 'column', 'donut', 'line'];
export const NUMERIC_TYPES = ['bigNumber', 'comparison', 'isotype', ...CHART_TYPES];
export const MAX_BLOCKS = 16;
export const TEXT_LIMITS = { title: 80, label: 80, note: 160, text: 420, name: 80, detail: 160, by: 80, role: 80, unit: 12, when: 40 };
export const MAX_POINTS = { bar: 12, column: 12, donut: 6, line: 24 };
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const CURRENCY = /^[A-Z]{3}$/;
const NUMBER_OPTS = ['format', 'decimals', 'currency', 'unit'];

const FIELDS = {
  bigNumber: ['value', 'label', 'note', ...NUMBER_OPTS],
  comparison: ['title', 'items', ...NUMBER_OPTS],
  isotype: ['title', 'n', 'of', 'icon', 'label', 'note'],
  bar: ['title', 'data', 'note', ...NUMBER_OPTS],
  column: ['title', 'data', 'note', ...NUMBER_OPTS],
  donut: ['title', 'data', 'note', 'showTotal', ...NUMBER_OPTS],
  line: ['title', 'data', 'note', 'yMin', ...NUMBER_OPTS],
  timeline: ['title', 'steps'],
  locations: ['title', 'items', ...NUMBER_OPTS],
  quote: ['text', 'by', 'role'],
  callout: ['title', 'text'],
  text: ['title', 'text'],
};
const ITEM_FIELDS = {
  comparison: ['label', 'value', 'note'],
  data: ['label', 'value'],
  steps: ['title', 'text', 'when'],
  locations: ['name', 'detail', 'value'],
};

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** True when the document shows at least one number. */
export function hasNumbers(doc) {
  return (doc.blocks || []).some((b) => isObj(b) && (NUMERIC_TYPES.includes(b.type) || (b.type === 'locations' && Array.isArray(b.items) && b.items.some((i) => isObj(i) && i.value !== undefined))));
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };

  const text = (obj, key, where, { required = false, max = TEXT_LIMITS[key] } = {}) => {
    const v = obj[key];
    if (v === undefined) {
      if (required) err(`${where}: "${key}" is required`);
      return;
    }
    if (typeof v !== 'string') return err(`${where}: "${key}" must be text`);
    if (required && v.trim() === '') return err(`${where}: "${key}" is required and must not be empty`);
    if (max && charCount(v) > max) err(`${where}: "${key}" has ${charCount(v)} characters; the limit is ${max}`);
  };
  const num = (obj, key, where, { required = true, min, integer = false } = {}) => {
    const v = obj[key];
    if (v === undefined) return required && err(`${where}: "${key}" is required`);
    if (!isNum(v)) return err(`${where}: "${key}" must be a JSON number, not text (write 4120, not "4,120")`);
    if (integer && !Number.isInteger(v)) err(`${where}: "${key}" must be a whole number`);
    if (min !== undefined && v < min) err(`${where}: "${key}" must be ${min} or more`);
  };
  const known = (obj, allowed, where) => {
    for (const k of Object.keys(obj)) if (!allowed.includes(k)) err(`${where}: unknown field "${k}" (allowed: ${allowed.join(', ')})`);
  };
  const list = (block, key, where, min, max) => {
    const v = block[key];
    if (!Array.isArray(v)) {
      err(`${where}: "${key}" must be a list`);
      return null;
    }
    if (v.length < min) err(`${where}: "${key}" needs at least ${min} item${min === 1 ? '' : 's'}`);
    if (v.length > max) err(`${where}: "${key}" has ${v.length} items; the limit is ${max}`);
    return v.filter((x, i) => (isObj(x) ? true : !err(`${where}.${key}[${i}] must be an object`)));
  };
  const numberOptions = (b, where) => {
    if (b.format !== undefined && !NUMBER_FORMATS.includes(b.format)) err(`${where}: "format" is "${b.format}"; use one of: ${NUMBER_FORMATS.join(', ')}`);
    if (b.decimals !== undefined && !(Number.isInteger(b.decimals) && b.decimals >= 0 && b.decimals <= 4)) err(`${where}: "decimals" must be a whole number from 0 to 4`);
    if (b.currency !== undefined && !(typeof b.currency === 'string' && CURRENCY.test(b.currency))) err(`${where}: "currency" must be a three-letter code such as EUR or USD`);
    if (b.format === 'currency' && b.currency === undefined) err(`${where}: format "currency" needs a "currency" code such as EUR`);
    if (b.currency !== undefined && b.format !== 'currency') err(`${where}: "currency" only applies when "format" is "currency"`);
    text(b, 'unit', where);
  };

  known(doc, TOP_FIELDS, 'the document');
  for (const key of REQUIRED) if (doc[key] === undefined) err(`"${key}" is required`);
  text(doc, 'title', 'the document', { required: true, max: LIMITS.title });
  for (const key of ['subtitle', 'kicker', 'source', 'footer']) text(doc, key, 'the document', { max: LIMITS[key] });
  if (doc.$schema !== undefined && typeof doc.$schema !== 'string') err('"$schema" must be text');
  if (doc.ownData !== undefined && typeof doc.ownData !== 'boolean') err('"ownData" must be true or false');
  if (doc.theme !== undefined && !THEME_IDS.includes(doc.theme)) err(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (doc.format !== undefined && !FORMAT_IDS.includes(doc.format)) err(`"format" is "${doc.format}"; use one of: ${FORMAT_IDS.join(', ')}`);
  if (doc.lang !== undefined && !(typeof doc.lang === 'string' && LANG.test(doc.lang))) err(`"lang" is ${JSON.stringify(doc.lang)}; use a language tag such as "en", "pt-PT" or "ar"`);

  if (doc.blocks !== undefined) {
    if (!Array.isArray(doc.blocks) || doc.blocks.length === 0) err('"blocks" must be a list with at least one block');
    else {
      if (doc.blocks.length > MAX_BLOCKS) err(`"blocks" has ${doc.blocks.length} blocks; the limit is ${MAX_BLOCKS}`);
      doc.blocks.forEach((b, i) => {
        const where = `blocks[${i}]`;
        if (!isObj(b)) return err(`${where} must be an object`);
        if (!BLOCK_TYPES.includes(b.type)) return err(`${where}: "type" is ${JSON.stringify(b.type)}; use one of: ${BLOCK_TYPES.join(', ')}`);
        known(b, ['type', ...FIELDS[b.type]], `${where} (${b.type})`);
        const w = `${where} (${b.type})`;
        for (const k of ['title', 'label', 'note', 'text', 'by', 'role']) if (FIELDS[b.type].includes(k)) text(b, k, w, { required: (b.type === 'bigNumber' && k === 'label') || (b.type === 'isotype' && k === 'label') || (['quote', 'callout', 'text'].includes(b.type) && k === 'text') || (CHART_TYPES.includes(b.type) && k === 'title') });
        if (FIELDS[b.type].includes('format')) numberOptions(b, w);
        switch (b.type) {
          case 'bigNumber':
            num(b, 'value', w);
            break;
          case 'isotype':
            num(b, 'of', w, { min: 1, integer: true });
            num(b, 'n', w, { min: 0, integer: true });
            if (isNum(b.of) && b.of > 100) err(`${w}: "of" is ${b.of}; the limit is 100 icons`);
            if (isNum(b.n) && isNum(b.of) && b.n > b.of) err(`${w}: "n" (${b.n}) is more than "of" (${b.of})`);
            if (!ICON_IDS.includes(b.icon)) err(`${w}: "icon" is ${JSON.stringify(b.icon)}; use one of: ${ICON_IDS.join(', ')}`);
            break;
          case 'comparison':
            list(b, 'items', w, 2, 4)?.forEach((it, k) => {
              const iw = `${w}.items[${k}]`;
              known(it, ITEM_FIELDS.comparison, iw);
              text(it, 'label', iw, { required: true, max: 48 });
              text(it, 'note', iw);
              num(it, 'value', iw, { min: 0 });
            });
            break;
          case 'bar':
          case 'column':
          case 'donut':
          case 'line': {
            const rows = list(b, 'data', w, b.type === 'line' ? 2 : 1, MAX_POINTS[b.type]);
            rows?.forEach((it, k) => {
              const iw = `${w}.data[${k}]`;
              known(it, ITEM_FIELDS.data, iw);
              text(it, 'label', iw, { required: true, max: 48 });
              num(it, 'value', iw, { min: b.type === 'donut' ? 0 : undefined });
            });
            if (b.type === 'donut' && rows?.every((it) => isNum(it.value)) && rows.reduce((a, it) => a + it.value, 0) <= 0) err(`${w}: the values add up to zero, so there is nothing to draw`);
            if (b.type === 'donut' && b.showTotal !== undefined && typeof b.showTotal !== 'boolean') err(`${w}: "showTotal" must be true or false`);
            if (b.type === 'line' && b.yMin !== undefined) {
              if (!isNum(b.yMin)) err(`${w}: "yMin" must be a JSON number`);
              else if (rows?.some((it) => isNum(it.value) && it.value < b.yMin)) err(`${w}: "yMin" (${b.yMin}) is above a value; the axis must start at or below the lowest value`);
            }
            break;
          }
          case 'timeline':
            list(b, 'steps', w, 2, 8)?.forEach((it, k) => {
              const iw = `${w}.steps[${k}]`;
              known(it, ITEM_FIELDS.steps, iw);
              text(it, 'title', iw, { required: true });
              text(it, 'text', iw, { max: 200 });
              text(it, 'when', iw);
            });
            break;
          case 'locations':
            list(b, 'items', w, 1, 8)?.forEach((it, k) => {
              const iw = `${w}.items[${k}]`;
              known(it, ITEM_FIELDS.locations, iw);
              text(it, 'name', iw, { required: true });
              text(it, 'detail', iw);
              num(it, 'value', iw, { required: false });
            });
            break;
          default:
        }
      });
    }
  }

  const numbers = Array.isArray(doc.blocks) && hasNumbers(doc);
  const sourced = typeof doc.source === 'string' && doc.source.trim() !== '';
  if (numbers && !sourced && doc.ownData !== true) {
    err('the infographic shows numbers, so it needs a "source" line that says where they come from (or "ownData": true when the numbers are the author\'s own)');
  }
  if (Array.isArray(doc.blocks) && doc.blocks.length > 10) warnings.push(`the document has ${doc.blocks.length} blocks; on a fixed page the text shrinks to fit. Consider fewer blocks or format "long".`);
  return { errors, warnings };
}
