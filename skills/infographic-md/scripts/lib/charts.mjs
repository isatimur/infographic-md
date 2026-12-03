// Mini-charts as inline SVG. Every chart is drawn from the user's numbers and
// nothing else. Scales are honest: bars and columns keep zero inside the domain,
// so a bar's length is proportional to its value.
// Callers pass fmt (value text), tick (axis text) and a title/description for
// screen readers. All user text is escaped here.

import { esc } from './text.mjs';
import { niceScale, mapLinear } from './scale.mjs';

export const CHART_W = 900;
const r2 = (n) => Math.round(n * 100) / 100;
const estWidth = (text, size) => String(text).length * size * 0.62;

function open(w, h, id, title, desc) {
  return `<svg class="ig-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="${id}-t ${id}-d" focusable="false"><title id="${id}-t">${esc(title)}</title><desc id="${id}-d">${esc(desc)}</desc>`;
}

/** Split a label into at most two lines of about `max` characters; cut with an ellipsis. */
export function wrapLabel(text, max) {
  const s = String(text).trim();
  if ([...s].length <= max) return [s];
  let first = '';
  const rest = [];
  for (const w of s.split(/\s+/)) {
    const next = first ? `${first} ${w}` : w;
    if (!rest.length && [...next].length <= max) first = next;
    else rest.push(w);
  }
  let second = rest.join(' ');
  if (!first) {
    const chars = [...s];
    first = chars.slice(0, max).join('');
    second = chars.slice(max).join('');
  }
  const cut = (x) => ([...x].length > max ? `${[...x].slice(0, max - 1).join('')}…` : x);
  return second ? [first, cut(second)] : [first];
}

/** Horizontal bars. The label sits above each bar; the value sits at the bar's end. */
export function barChart({ data, fmt, tick, id, title, desc }) {
  const values = data.map((d) => d.value);
  const sc = niceScale(Math.min(0, ...values), Math.max(0, ...values));
  const FS = 24;
  const posW = Math.max(0, ...data.filter((d) => d.value >= 0).map((d) => estWidth(fmt(d.value), FS))) + 14;
  const negW = Math.max(0, ...data.filter((d) => d.value < 0).map((d) => estWidth(fmt(d.value), FS))) + 14;
  const x0 = sc.min < 0 ? Math.max(negW, 40) : 0;
  const x1 = CHART_W - (sc.max > 0 ? posW : 0);
  const X = (v) => r2(mapLinear(v, sc, x0, x1));
  const ROW = 64;
  const top = 6;
  const plotH = data.length * ROW;
  const h = top + plotH + 44;
  let s = open(CHART_W, h, id, title, desc);
  for (const t of sc.ticks) {
    s += `<line class="ig-grid" x1="${X(t)}" x2="${X(t)}" y1="${top}" y2="${top + plotH}"/>`;
    s += `<text class="ig-t" x="${X(t)}" y="${top + plotH + 32}" text-anchor="${X(t) < 14 ? 'start' : 'middle'}" font-size="22">${esc(tick(t, sc.step))}</text>`;
  }
  data.forEach((d, i) => {
    const y = top + i * ROW;
    const x = d.value >= 0 ? X(0) : X(d.value);
    const w = Math.abs(X(d.value) - X(0));
    s += `<text class="ig-l" x="${sc.min < 0 ? 0 : 14}" y="${y + 26}" font-size="${FS}">${esc(d.label)}</text>`;
    s += `<rect class="ig-bar ig-s0" data-v="${d.value}" x="${x}" y="${y + 36}" width="${r2(w)}" height="24"/>`;
    const lx = d.value >= 0 ? X(d.value) + 10 : X(d.value) - 10;
    s += `<text class="ig-v" x="${r2(lx)}" y="${y + 56}" text-anchor="${d.value >= 0 ? 'start' : 'end'}" font-size="${FS}">${esc(fmt(d.value))}</text>`;
  });
  s += `<line class="ig-zero" x1="${X(0)}" x2="${X(0)}" y1="${top}" y2="${top + plotH}"/>`;
  return `${s}</svg>`;
}

/** Shared frame for column and line charts: y scale, gridlines, tick labels. */
function frame({ sc, data, tick, w, h, left, top, plotH }) {
  const Y = (v) => r2(mapLinear(v, { min: sc.max, max: sc.min }, top, top + plotH));
  let s = '';
  for (const t of sc.ticks) {
    s += `<line class="ig-grid" x1="${left}" x2="${w}" y1="${Y(t)}" y2="${Y(t)}"/>`;
    s += `<text class="ig-t" x="${left - 12}" y="${Y(t) + 7}" text-anchor="end" font-size="22">${esc(tick(t, sc.step))}</text>`;
  }
  return { Y, grid: s };
}

const leftMargin = (sc, tick) => Math.max(56, Math.max(...sc.ticks.map((t) => estWidth(tick(t, sc.step), 22))) + 22);

/** Vertical columns with the zero line drawn; negative values hang below it. */
export function columnChart({ data, fmt, tick, id, title, desc }) {
  const values = data.map((d) => d.value);
  const sc = niceScale(Math.min(0, ...values), Math.max(0, ...values));
  const left = leftMargin(sc, tick);
  const top = 40;
  const plotH = 340;
  const labelH = 86;
  const h = top + plotH + labelH;
  const { Y, grid } = frame({ sc, data, tick, w: CHART_W, h, left, top, plotH });
  const plotW = CHART_W - left;
  const slot = plotW / data.length;
  const barW = Math.min(110, slot * 0.64);
  const maxLen = Math.max(...data.map((d) => fmt(d.value).length));
  const vfs = Math.max(14, Math.min(24, Math.floor((slot * 0.96) / (maxLen * 0.62))));
  const lfs = slot < 80 ? 18 : 21;
  const maxChars = Math.max(4, Math.floor((slot * 0.96) / (lfs * 0.56)));
  let s = open(CHART_W, h, id, title, desc) + grid;
  data.forEach((d, i) => {
    const cx = left + slot * (i + 0.5);
    const yv = Y(d.value);
    const y0 = Y(0);
    s += `<rect class="ig-bar ig-s0" data-v="${d.value}" x="${r2(cx - barW / 2)}" y="${r2(Math.min(yv, y0))}" width="${r2(barW)}" height="${r2(Math.abs(yv - y0))}"/>`;
    const ly = d.value >= 0 ? yv - 10 : yv + vfs + 6;
    s += `<text class="ig-v" x="${r2(cx)}" y="${r2(ly)}" text-anchor="middle" font-size="${vfs}">${esc(fmt(d.value))}</text>`;
    wrapLabel(d.label, maxChars).forEach((line, k) => {
      s += `<text class="ig-l" x="${r2(cx)}" y="${top + plotH + 32 + k * (lfs + 6)}" text-anchor="middle" font-size="${lfs}">${esc(line)}</text>`;
    });
  });
  s += `<line class="ig-zero" x1="${left}" x2="${CHART_W}" y1="${Y(0)}" y2="${Y(0)}"/>`;
  return `${s}</svg>`;
}

/** A line over evenly spaced categories. The axis starts at zero unless yMin says otherwise. */
export function lineChart({ data, fmt, tick, id, title, desc, yMin, axisNote }) {
  const values = data.map((d) => d.value);
  const lo = typeof yMin === 'number' ? yMin : Math.min(0, ...values);
  const hi = typeof yMin === 'number' ? Math.max(...values) : Math.max(0, ...values);
  const sc = niceScale(Math.min(lo, ...values), hi);
  const left = leftMargin(sc, tick);
  const top = 44;
  const plotH = 340;
  const labelH = 70;
  const h = top + plotH + labelH + (typeof yMin === 'number' ? 30 : 0);
  const { Y, grid } = frame({ sc, data, tick, w: CHART_W, h, left, top, plotH });
  const x0 = left + 28;
  const x1 = CHART_W - 36;
  const n = data.length;
  const X = (i) => r2(x0 + (i * (x1 - x0)) / (n - 1));
  const pts = data.map((d, i) => `${X(i)},${Y(d.value)}`).join(' ');
  const baseY = Y(Math.max(sc.min, Math.min(0, sc.max)));
  const every = Math.ceil(n / 8);
  const maxI = values.indexOf(Math.max(...values));
  const minI = values.indexOf(Math.min(...values));
  let s = open(CHART_W, h, id, title, desc) + grid;
  s += `<polygon class="ig-area" points="${X(0)},${baseY} ${pts} ${X(n - 1)},${baseY}"/>`;
  s += `<polyline class="ig-line" points="${pts}" fill="none"/>`;
  data.forEach((d, i) => {
    s += `<circle class="ig-dot" data-v="${d.value}" cx="${X(i)}" cy="${Y(d.value)}" r="7"/>`;
    const showValue = n <= 8 || i === 0 || i === n - 1 || i === maxI || i === minI;
    if (showValue) s += `<text class="ig-v" x="${X(i)}" y="${Y(d.value) - 16}" text-anchor="${i === 0 && n > 2 ? 'start' : i === n - 1 && n > 2 ? 'end' : 'middle'}" font-size="22">${esc(fmt(d.value))}</text>`;
    if (i % every === 0 || i === n - 1) {
      const lines = wrapLabel(d.label, Math.max(5, Math.floor(((x1 - x0) / Math.min(n, 8)) / 11)));
      lines.forEach((line, k) => {
        s += `<text class="ig-l" x="${X(i)}" y="${top + plotH + 34 + k * 26}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}" font-size="21">${esc(line)}</text>`;
      });
    }
  });
  s += `<line class="ig-zero" x1="${left}" x2="${CHART_W}" y1="${Y(Math.max(sc.min, Math.min(0, sc.max)))}" y2="${Y(Math.max(sc.min, Math.min(0, sc.max)))}"/>`;
  if (typeof yMin === 'number') s += `<text class="ig-t" x="${left}" y="${h - 8}" font-size="20">${esc(axisNote)}</text>`;
  return `${s}</svg>`;
}

/** A ring split by share. Returns the svg and the legend as HTML (so long labels wrap). */
export function donutChart({ data, fmt, id, title, desc, center, centerLabel }) {
  const total = data.reduce((a, d) => a + d.value, 0);
  const C = 210;
  const R = 204;
  const r = 128;
  let a = -Math.PI / 2;
  const P = (ang, rad) => `${r2(C + rad * Math.cos(ang))} ${r2(C + rad * Math.sin(ang))}`;
  let s = open(2 * C, 2 * C, id, title, desc);
  data.forEach((d, i) => {
    if (d.value <= 0) return;
    const sweep = Math.min((d.value / total) * 2 * Math.PI, 2 * Math.PI - 0.0002);
    const b = a + sweep;
    const large = sweep > Math.PI ? 1 : 0;
    s += `<path class="ig-slice ig-s${i % 6}" data-v="${d.value}" d="M${P(a, R)} A${R} ${R} 0 ${large} 1 ${P(b, R)} L${P(b, r)} A${r} ${r} 0 ${large} 0 ${P(a, r)} Z"/>`;
    a += (d.value / total) * 2 * Math.PI;
  });
  if (center) {
    s += `<text class="ig-cn" x="${C}" y="${C + 14}" text-anchor="middle" font-size="${center.length > 7 ? 48 : 64}">${esc(center)}</text>`;
    if (centerLabel) s += `<text class="ig-t" x="${C}" y="${C + 52}" text-anchor="middle" font-size="22">${esc(centerLabel)}</text>`;
  }
  s += '</svg>';
  const legend = data
    .map((d, i) => `<li><span class="ig-sw ig-sw${i % 6}"></span><span class="ig-ll" dir="auto">${esc(d.label)}</span><span class="ig-lv">${esc(fmt(d.value))}</span></li>`)
    .join('');
  return { svg: s, legend: `<ul class="ig-legend">${legend}</ul>`, total };
}
