// Axis scales. Bars and columns always keep zero inside the domain, so a bar's
// length is proportional to its value. test/charts.test.mjs checks this.

function niceNum(x, round) {
  const exp = Math.floor(Math.log10(x));
  const f = x / 10 ** exp;
  let nf;
  if (round) nf = f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10;
  else nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return nf * 10 ** exp;
}

const clean = (x) => Number(x.toPrecision(12));

/** A "nice" scale that covers [min, max]: { min, max, step, ticks }. */
export function niceScale(min, max, count = 5) {
  let lo = min;
  let hi = max;
  if (lo === hi) {
    if (hi === 0) hi = 1;
    else if (hi > 0) lo = 0;
    else hi = 0;
  }
  const range = niceNum(hi - lo, false);
  const step = niceNum(range / (count - 1), true);
  const a = clean(Math.floor(clean(lo / step)) * step);
  const b = clean(Math.ceil(clean(hi / step)) * step);
  const ticks = [];
  for (let v = a, i = 0; v <= b + step / 1000 && i < 100; i++, v = clean(a + (i) * step)) ticks.push(clean(v));
  return { min: a, max: b, step, ticks };
}

/** Map a value to a position between p0 (domain min) and p1 (domain max). */
export function mapLinear(v, scale, p0, p1) {
  return p0 + ((v - scale.min) / (scale.max - scale.min)) * (p1 - p0);
}
