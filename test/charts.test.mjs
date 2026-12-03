// Chart tests: the scales are honest. Bars start at zero, lengths are proportional to values,
// negative values hang from the zero line, and a line chart says when its axis does not start at zero.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { niceScale, mapLinear } from '../skills/infographic-md/scripts/lib/scale.mjs';
import { barChart, columnChart, lineChart, donutChart, wrapLabel } from '../skills/infographic-md/scripts/lib/charts.mjs';
import { renderInfographic } from '../skills/infographic-md/scripts/lib/render.mjs';

const fmt = (v) => String(v);
const tick = (v) => String(v);
const attr = (tag, name) => Number(new RegExp(`\\s${name}="(-?[\\d.]+)"`).exec(tag)[1]);
const rects = (svg) => [...svg.matchAll(/<rect class="ig-bar[^>]*>/g)].map((m) => m[0]);
const mk = (values) => values.map((v, i) => ({ label: `L${i}`, value: v }));
const args = (values, extra = {}) => ({ data: mk(values), fmt, tick, id: 'c', title: 'T', desc: 'D', ...extra });

test('niceScale covers the data, includes the ends and uses round steps', () => {
  const s = niceScale(0, 4120);
  assert.equal(s.min, 0);
  assert.ok(s.max >= 4120);
  assert.deepEqual(s.ticks, [0, 1000, 2000, 3000, 4000, 5000]);
  assert.deepEqual(niceScale(0, 46).ticks, [0, 10, 20, 30, 40, 50]);
  assert.deepEqual(niceScale(-20, 40).ticks, [-20, 0, 20, 40]);
  assert.deepEqual(niceScale(0, 0.7).ticks, [0, 0.2, 0.4, 0.6, 0.8]);
  assert.deepEqual(niceScale(0, 0), { min: 0, max: 1, step: 0.2, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] });
  assert.equal(mapLinear(5, { min: 0, max: 10 }, 0, 200), 100);
});

test('bar chart: zero baseline, lengths proportional to values', () => {
  const svg = barChart(args([10, 20, 40]));
  const r = rects(svg);
  assert.equal(r.length, 3);
  const widths = r.map((t) => attr(t, 'width'));
  const xs = r.map((t) => attr(t, 'x'));
  assert.deepEqual(xs, [0, 0, 0], 'every bar starts at the zero line, at the left edge');
  assert.ok(Math.abs(widths[1] / widths[0] - 2) < 0.02);
  assert.ok(Math.abs(widths[2] / widths[0] - 4) < 0.02);
  // The zero line sits where the bars start.
  assert.match(svg, /<line class="ig-zero" x1="0" x2="0"/);
});

test('bar chart: the axis does not start above zero even when every value is large', () => {
  const svg = barChart(args([980, 1000]));
  const [a, b] = rects(svg).map((t) => attr(t, 'width'));
  assert.ok(a / b > 0.97 && a / b < 0.99, `bars of 980 and 1000 differ by 2 %, not more (${a} vs ${b})`);
  assert.match(svg, />0<\/text>/);
});

test('bar chart: negative values hang left of the zero line, to scale', () => {
  const svg = barChart(args([-20, 40]));
  const [neg, pos] = rects(svg);
  const zero = Number(/<line class="ig-zero" x1="([\d.]+)"/.exec(svg)[1]);
  assert.ok(zero > 0);
  assert.ok(Math.abs(attr(neg, 'x') + attr(neg, 'width') - zero) < 0.02, 'the negative bar ends at zero');
  assert.ok(Math.abs(attr(pos, 'x') - zero) < 0.02, 'the positive bar starts at zero');
  assert.ok(Math.abs(attr(pos, 'width') / attr(neg, 'width') - 2) < 0.02);
});

test('bar chart: a zero value draws a zero-length bar', () => {
  const svg = barChart(args([0, 5]));
  assert.equal(attr(rects(svg)[0], 'width'), 0);
});

test('column chart: heights are proportional, every column stands on the zero line', () => {
  const svg = columnChart(args([10, 20, 40]));
  const r = rects(svg);
  const h = r.map((t) => attr(t, 'height'));
  const bottoms = r.map((t) => attr(t, 'y') + attr(t, 'height'));
  assert.ok(Math.abs(h[1] / h[0] - 2) < 0.02);
  assert.ok(Math.abs(h[2] / h[0] - 4) < 0.02);
  assert.ok(bottoms.every((b) => Math.abs(b - bottoms[0]) < 0.02));
  const zeroY = Number(/<line class="ig-zero" x1="[\d.]+" x2="[\d.]+" y1="([\d.]+)"/.exec(svg)[1]);
  assert.ok(Math.abs(bottoms[0] - zeroY) < 0.02);
});

test('column chart: negative columns hang below the zero line', () => {
  const svg = columnChart(args([-20, 40]));
  const [neg, pos] = rects(svg);
  const zeroY = Number(/<line class="ig-zero" x1="[\d.]+" x2="[\d.]+" y1="(-?[\d.]+)"/.exec(svg)[1]);
  assert.ok(Math.abs(attr(neg, 'y') - zeroY) < 0.02, 'the negative column starts at zero and goes down');
  assert.ok(Math.abs(attr(pos, 'y') + attr(pos, 'height') - zeroY) < 0.02);
  assert.ok(Math.abs(attr(pos, 'height') / attr(neg, 'height') - 2) < 0.02);
});

test('line chart: zero baseline by default; yMin moves it and says so', () => {
  const zero = lineChart(args([50, 60, 70], { axisNote: 'x' }));
  assert.match(zero, />0<\/text>/);
  assert.doesNotMatch(zero, /Axis starts/);
  const moved = lineChart(args([50, 60, 70], { yMin: 40, axisNote: 'The axis starts at 40.' }));
  assert.match(moved, /The axis starts at 40\./);
  assert.doesNotMatch(moved, />0<\/text>/);
  assert.equal((moved.match(/<circle class="ig-dot"/g) || []).length, 3);
});

test('donut: one slice per positive value, a total in the middle, a legend', () => {
  const d = donutChart({ data: mk([50, 30, 20, 0]), fmt, id: 'd', title: 'T', desc: 'D', center: '100', centerLabel: 'Total' });
  assert.equal((d.svg.match(/<path class="ig-slice/g) || []).length, 3);
  assert.equal(d.total, 100);
  assert.match(d.svg, />100<\/text>/);
  assert.equal((d.legend.match(/<li>/g) || []).length, 4);
  const one = donutChart({ data: mk([7]), fmt, id: 'd', title: 'T', desc: 'D' });
  assert.match(one.svg, /<path class="ig-slice ig-s0"/);
});

test('wrapLabel: two lines at most, cut with an ellipsis', () => {
  assert.deepEqual(wrapLabel('Short', 10), ['Short']);
  assert.deepEqual(wrapLabel('Quinta do Sol', 8), ['Quinta', 'do Sol']);
  const long = wrapLabel('A very long label that cannot fit on two short lines', 10);
  assert.equal(long.length, 2);
  assert.ok(long[1].endsWith('…'));
  assert.equal(wrapLabel('Supercalifragilistic', 6).length, 2);
});

test('a full page keeps the numbers the user wrote, nothing else', () => {
  const doc = { title: 'T', ownData: true, blocks: [{ type: 'bar', title: 'B', data: mk([12.5, 3, 0.25]) }] };
  const html = renderInfographic(doc);
  assert.match(html, /<text class="ig-v"[^>]*>12\.50<\/text>/, 'all values share the decimals the data needs');
  assert.match(html, />3\.00<\/text>/);
  assert.match(html, />0\.25<\/text>/);
});
