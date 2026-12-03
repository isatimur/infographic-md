// Number formatting with Intl, in the infographic's locale.
// The engine never rounds a number the user did not ask to round: by default
// it shows as many decimals as the value has. "compact" is the one exception,
// and the user picks it on purpose.

import { esc } from './text.mjs';

export const NUMBER_FORMATS = ['number', 'compact', 'percent', 'currency'];

/** Decimals written in the value itself: 12.50 -> 1 (JSON drops the trailing 0), 3 -> 0. */
export function decimalsOf(value) {
  const s = String(value);
  if (/e/i.test(s)) return 0;
  const dot = s.indexOf('.');
  return dot === -1 ? 0 : Math.min(4, s.length - dot - 1);
}

/** The Intl options for a block. spec: { format, decimals, currency }. */
export function intlOptions(value, spec = {}) {
  const format = spec.format || 'number';
  const d = Number.isInteger(spec.decimals) ? spec.decimals : null;
  switch (format) {
    case 'compact':
      return { notation: 'compact', maximumFractionDigits: d ?? 1, minimumFractionDigits: d ?? 0 };
    case 'percent': {
      // The user writes 42 for 42 %. Intl wants 0.42, which needs two more decimals.
      const dd = d ?? decimalsOf(value);
      return { style: 'percent', maximumFractionDigits: dd, minimumFractionDigits: dd };
    }
    case 'currency': {
      const dd = d ?? decimalsOf(value);
      return { style: 'currency', currency: spec.currency, maximumFractionDigits: Math.max(dd, d ?? 0), minimumFractionDigits: dd };
    }
    default: {
      const dd = d ?? decimalsOf(value);
      return { maximumFractionDigits: dd, minimumFractionDigits: dd };
    }
  }
}

function formatter(locale, value, spec) {
  const opts = intlOptions(value, spec);
  try {
    return new Intl.NumberFormat(locale, opts);
  } catch {
    return new Intl.NumberFormat('en', opts);
  }
}

const scaled = (value, spec) => ((spec.format || 'number') === 'percent' ? value / 100 : value);

/** Plain formatted text: 4120 -> "4,120" (en) or "4120" (pt). */
export function formatText(value, spec = {}, locale = 'en') {
  const text = formatter(locale, value, spec).format(scaled(value, spec));
  return spec.unit ? `${text} ${spec.unit}` : text;
}

const NUMERIC = new Set(['integer', 'group', 'decimal', 'fraction', 'minusSign', 'plusSign']);

/**
 * Formatted HTML: digits stay as text, signs and words (%, €, K, mil) go into
 * <span class="ig-u"> so a theme can set them smaller. The user's unit follows.
 */
export function formatHtml(value, spec = {}, locale = 'en') {
  const parts = formatter(locale, value, spec).formatToParts(scaled(value, spec));
  let html = '';
  let pending = '';
  const flush = () => {
    if (pending.trim()) html += `<span class="ig-u">${esc(pending)}</span>`;
    else if (pending) html += esc(pending);
    pending = '';
  };
  for (const p of parts) {
    if (NUMERIC.has(p.type)) {
      flush();
      html += esc(p.value);
    } else pending += p.value;
  }
  flush();
  if (spec.unit) html += `<span class="ig-unit">${esc(spec.unit)}</span>`;
  return html;
}
