// Turn blocks into HTML. Each block gives two things:
//   graphic  the markup that sits on the page
//   textual  the same facts as sentences and a data table, for the text version
// Every user string goes through esc() before it reaches either one.

import { esc, notesToHtml } from './text.mjs';
import { decimalsOf, formatHtml, formatText } from './numbers.mjs';
import { barChart, columnChart, lineChart, donutChart, CHART_W } from './charts.mjs';
import { iconSvg, ICON_LABELS } from './icons.mjs';

/** The number format of a block, with the decimals the user's own values need. */
export function specOf(block, values) {
  const spec = { format: block.format, currency: block.currency, unit: block.unit };
  if (block.decimals !== undefined) spec.decimals = block.decimals;
  else if ((block.format || 'number') !== 'compact') spec.decimals = Math.max(0, ...values.map(decimalsOf));
  return spec;
}

const table = (caption, headers, rows, id) =>
  `<table${id ? ` id="${id}"` : ''}><caption>${esc(caption)}</caption><thead><tr>${headers.map((h, i) => `<th scope="col"${i ? ' class="num"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr><th scope="row" dir="auto">${esc(r[0])}</th>${r.slice(1).map((c) => `<td class="num">${esc(c)}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`;

const heading = (b) => (b.title ? `<h2 class="ig-bt" dir="auto">${esc(b.title)}</h2>` : '');
const note = (b) => (b.note ? `<p class="ig-note" dir="auto">${esc(b.note)}</p>` : '');
const para = (s) => `<p dir="auto">${esc(s)}</p>`;

function extremes(data, fmt, t) {
  const hi = data.reduce((a, d) => (d.value > a.value ? d : a), data[0]);
  const lo = data.reduce((a, d) => (d.value < a.value ? d : a), data[0]);
  if (data.length < 2 || hi === lo) return '';
  return `${t.highest}: ${hi.label} (${fmt(hi.value)}). ${t.lowest}: ${lo.label} (${fmt(lo.value)}).`;
}

/** Render every block. Returns { graphic, textual } as HTML strings. */
export function renderBlocks(doc, { locale, t, cardId }) {
  const graphic = [];
  const textual = [];
  const blocks = doc.blocks;
  const sec = (title, inner) => textual.push(`<section class="ig-tb"><h3 dir="auto">${esc(title)}</h3>${inner}</section>`);

  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const id = `ig${cardId}b${i}`;

    if (b.type === 'bigNumber') {
      // Neighbouring key figures share one row (up to three).
      const run = [b];
      while (i + 1 < blocks.length && blocks[i + 1].type === 'bigNumber' && run.length < 3) run.push(blocks[++i]);
      graphic.push(
        `<section class="ig-block ig-row ig-row-${run.length}">${run
          .map((r) => {
            const spec = specOf(r, [r.value]);
            return `<div class="ig-stat"><p class="ig-num">${formatHtml(r.value, spec, locale)}</p><p class="ig-lab" dir="auto">${esc(r.label)}</p>${note(r)}</div>`;
          })
          .join('')}</section>`,
      );
      sec(
        t.bigNumber,
        `<ul>${run
          .map((r) => `<li dir="auto">${esc(r.label)}: <strong>${esc(formatText(r.value, specOf(r, [r.value]), locale))}</strong>${r.note ? `. ${esc(r.note)}` : ''}</li>`)
          .join('')}</ul>`,
      );
      continue;
    }

    if (b.type === 'comparison') {
      const spec = specOf(b, b.items.map((x) => x.value));
      const max = Math.max(...b.items.map((x) => x.value));
      const items = b.items
        .map((x, k) => {
          const pct = max > 0 ? Math.round((x.value / max) * 10000) / 100 : 0;
          return `<div class="ig-ci ig-ci${k}"><p class="ig-lab" dir="auto">${esc(x.label)}</p><p class="ig-num">${formatHtml(x.value, spec, locale)}</p><div class="ig-track"><span class="ig-fill" data-pct="${pct}" style="width:${pct}%"></span></div>${x.note ? `<p class="ig-note" dir="auto">${esc(x.note)}</p>` : ''}</div>`;
        })
        .join(b.items.length === 2 ? `<span class="ig-vs" aria-hidden="true">${esc(t.vs)}</span>` : '');
      graphic.push(`<section class="ig-block ig-cmp ig-cmp-${b.items.length}">${heading(b)}<div class="ig-cmp-row">${items}</div></section>`);
      sec(
        b.title || t.comparison,
        table(b.title || t.comparison, [t.item, t.value], b.items.map((x) => [x.label, formatText(x.value, spec, locale)]), `${id}-table`),
      );
      continue;
    }

    if (b.type === 'isotype') {
      const cols = isoCols(b.of);
      const cell = Math.min(96, Math.floor(CHART_W / cols));
      const rows = Math.ceil(b.of / cols);
      const size = Math.round(cell * 0.84);
      const gap = Math.round((cell - size) / 2);
      let s = `<svg class="ig-svg" viewBox="0 0 ${cell * cols} ${cell * rows}" width="${cell * cols}" height="${cell * rows}" style="--svgw:${cell * cols}" role="img" aria-labelledby="${id}-t"><title id="${id}-t">${esc(`${b.n} ${t.of} ${b.of}: ${b.label}`)}</title><defs><symbol id="${id}-i" viewBox="0 0 24 24" fill-rule="evenodd">${iconSvg(b.icon)}</symbol></defs>`;
      for (let k = 0; k < b.of; k++) {
        s += `<use href="#${id}-i" class="${k < b.n ? 'ig-on' : 'ig-off'}" x="${(k % cols) * cell + gap}" y="${Math.floor(k / cols) * cell + gap}" width="${size}" height="${size}"/>`;
      }
      s += '</svg>';
      graphic.push(
        `<section class="ig-block ig-iso">${heading(b)}<figure class="ig-fig">${s}<figcaption><span class="ig-num">${esc(b.n)}<span class="ig-u"> ${esc(t.of)} ${esc(b.of)}</span></span><span class="ig-lab" dir="auto">${esc(b.label)}</span></figcaption></figure>${note(b)}</section>`,
      );
      sec(b.title || t.isotype, `<p dir="auto"><strong>${esc(b.n)} ${esc(t.of)} ${esc(b.of)}</strong>: ${esc(b.label)} (${esc(ICON_LABELS[b.icon])})</p>`);
      continue;
    }

    if (['bar', 'column', 'line', 'donut'].includes(b.type)) {
      const values = b.data.map((d) => d.value);
      const spec = specOf(b, values);
      const fmt = (v) => formatText(v, spec, locale);
      const tick = (v, step) => formatText(v, { ...spec, unit: undefined, decimals: (b.format || 'number') === 'compact' ? undefined : Math.max(decimalsOf(step), b.decimals ?? 0) }, locale);
      const kind = t[b.type];
      const desc = `${kind}. ${b.data.map((d) => `${d.label}: ${fmt(d.value)}`).join('; ')}.`;
      const common = { data: b.data, fmt, tick, id, title: b.title, desc };
      let fig;
      let axisNote = '';
      let shares = null;
      if (b.type === 'bar') fig = barChart(common);
      else if (b.type === 'column') fig = columnChart(common);
      else if (b.type === 'line') {
        axisNote = typeof b.yMin === 'number' ? `${t.axisFrom} ${formatText(b.yMin, { ...spec, unit: undefined }, locale)}.` : '';
        fig = lineChart({ ...common, yMin: b.yMin, axisNote });
      } else {
        const total = values.reduce((a, v) => a + v, 0);
        shares = values.map((v) => formatText((v / total) * 100, { format: 'percent', decimals: 1 }, locale));
        const showTotal = b.showTotal !== false;
        const d = donutChart({ ...common, center: showTotal ? fmt(total) : '', centerLabel: showTotal ? t.total : '' });
        fig = `<div class="ig-donut">${d.svg}${d.legend}</div>`;
      }
      graphic.push(`<section class="ig-block ig-chart ig-k-${b.type}">${heading(b)}<figure class="ig-fig">${fig}</figure>${note(b)}</section>`);
      const headers = shares ? [t.item, t.value, t.share] : [t.item, t.value];
      const rows = b.data.map((d, k) => (shares ? [d.label, fmt(d.value), shares[k]] : [d.label, fmt(d.value)]));
      const summary = extremes(b.data, fmt, t);
      sec(
        b.title,
        `<p dir="auto">${esc(kind)}.${summary ? ` ${esc(summary)}` : ''}${axisNote ? ` ${esc(axisNote)}` : ''}</p>${table(`${t.table}: ${b.title}`, headers, rows, `${id}-table`)}${b.note ? para(b.note) : ''}`,
      );
      continue;
    }

    if (b.type === 'timeline') {
      const steps = b.steps
        .map((s, k) => `<li><span class="ig-dot-n">${k + 1}</span><div>${s.when ? `<p class="ig-when" dir="auto">${esc(s.when)}</p>` : ''}<p class="ig-st" dir="auto">${esc(s.title)}</p>${s.text ? `<p class="ig-sx" dir="auto">${esc(s.text)}</p>` : ''}</div></li>`)
        .join('');
      graphic.push(`<section class="ig-block ig-timeline">${heading(b)}<ol class="ig-steps">${steps}</ol></section>`);
      sec(b.title || t.timeline, `<ol>${b.steps.map((s) => `<li dir="auto">${s.when ? `${esc(s.when)}: ` : ''}<strong>${esc(s.title)}</strong>${s.text ? `. ${esc(s.text)}` : ''}</li>`).join('')}</ol>`);
      continue;
    }

    if (b.type === 'locations') {
      const withValue = b.items.filter((x) => x.value !== undefined);
      const spec = specOf(b, withValue.map((x) => x.value));
      const items = b.items
        .map((x) => `<li><span class="ig-pin" aria-hidden="true"></span><div><p class="ig-st" dir="auto">${esc(x.name)}</p>${x.detail ? `<p class="ig-sx" dir="auto">${esc(x.detail)}</p>` : ''}</div>${x.value !== undefined ? `<p class="ig-lv">${formatHtml(x.value, spec, locale)}</p>` : ''}</li>`)
        .join('');
      graphic.push(`<section class="ig-block ig-locs">${heading(b)}<ul class="ig-places">${items}</ul></section>`);
      sec(
        b.title || t.locations,
        withValue.length
          ? table(b.title || t.locations, [t.place, t.value, t.details], b.items.map((x) => [x.name, x.value === undefined ? '' : formatText(x.value, spec, locale), x.detail || '']), `${id}-table`)
          : `<ul>${b.items.map((x) => `<li dir="auto"><strong>${esc(x.name)}</strong>${x.detail ? `. ${esc(x.detail)}` : ''}</li>`).join('')}</ul>`,
      );
      continue;
    }

    if (b.type === 'quote') {
      graphic.push(`<section class="ig-block ig-quote"><blockquote><p class="ig-qt" dir="auto">${esc(b.text)}</p>${b.by ? `<footer dir="auto"><span class="ig-by">${esc(b.by)}</span>${b.role ? `<span class="ig-role">${esc(b.role)}</span>` : ''}</footer>` : ''}</blockquote></section>`);
      sec(t.quote, `<blockquote><p dir="auto">${esc(b.text)}</p>${b.by ? `<footer dir="auto">${esc(b.by)}${b.role ? `, ${esc(b.role)}` : ''}</footer>` : ''}</blockquote>`);
      continue;
    }

    // callout and text
    graphic.push(`<section class="ig-block ig-${b.type === 'callout' ? 'callout' : 'prose'}">${b.title ? `<h2 class="ig-bt" dir="auto">${esc(b.title)}</h2>` : ''}<div class="ig-body">${notesToHtml(b.text)}</div></section>`);
    sec(b.title || (b.type === 'callout' ? t.callout : t.text), notesToHtml(b.text));
  }
  return { graphic: graphic.join('\n'), textual: textual.join('\n') };
}

/** Icons per row: all in one row up to 10, else the largest even split of 4 to 10, else 10. */
export function isoCols(total) {
  if (total <= 10) return total;
  for (let c = 10; c >= 4; c--) if (total % c === 0) return c;
  return 10;
}
