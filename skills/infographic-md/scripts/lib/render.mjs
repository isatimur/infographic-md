// Render an infographic document to one self-contained HTML file.
// The page holds the graphic at its exact format, then a text version with
// the same facts as sentences and data tables. A small inline script shrinks the
// content until it fits the page (data-fit="ok" on <html>); the text version
// is hidden when printing.

import { esc, langDir } from './text.mjs';
import { FORMATS, FORMAT_IDS, DEFAULT_FORMAT, cssSide, designK, pageRule } from './formats.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { strings } from './i18n.mjs';
import { renderBlocks } from './blocks.mjs';
import { u } from './units.mjs';

export { u };

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d7d9de;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#14161a;display:flex;flex-direction:column;align-items:center;gap:40px;padding:40px 16px 64px}
.ig-skip{position:absolute;left:12px;top:-60px;background:#14161a;color:#fff;padding:10px 16px;border-radius:6px;z-index:10;font:600 15px system-ui,sans-serif}
.ig-skip:focus{top:12px;outline:3px solid #ffbf47}
.ig{--s:1;--p:calc(var(--k)*var(--s)*1px);position:relative;flex:none;width:var(--w);height:var(--h);display:flex;flex-direction:column;overflow:hidden;background:var(--bg);color:var(--ink);
  font-family:var(--f-text);font-size:${u(30)};line-height:1.35;padding:calc(var(--pad)*var(--k)*1px);overflow-wrap:anywhere;font-variant-numeric:tabular-nums;box-shadow:0 2px 6px rgba(0,0,0,.1),0 22px 54px rgba(0,0,0,.2)}
.ig.fmt-web{--k:.7037;width:min(760px,100%);height:auto;overflow:visible}
.ig-head{flex:none;margin-bottom:${u(40)}}
.ig-kicker{font-size:${u(24)};letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:var(--accent);margin-bottom:${u(18)}}
.ig-title{font-family:var(--f-display);font-size:calc(var(--t-size)*var(--p));line-height:1.04;font-weight:var(--t-weight,800);letter-spacing:var(--t-track,-.02em);text-wrap:balance}
.ig-sub{font-size:${u(34)};line-height:1.3;color:var(--muted);margin-top:${u(22)};text-wrap:pretty}
.ig-main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:space-between;gap:calc(var(--gap,44)*var(--p));overflow:hidden}
.ig.fmt-web .ig-main{justify-content:flex-start;overflow:visible}
.ig-main>*{flex:none;min-width:0}
.ig-bt{font-family:var(--f-display);font-size:${u(38)};line-height:1.15;margin-bottom:${u(22)};font-weight:var(--bt-weight,700)}
.ig-foot{flex:none;margin-top:${u(36)};padding-top:${u(22)};border-top:1px solid var(--line);font-size:${u(22)};color:var(--muted);line-height:1.4}
.ig-foot p+p{margin-top:${u(6)}}
.ig-source b{color:var(--ink)}
.ig-row{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:${u(36)}}
.ig-row-1{--n:1;--nf:1}.ig-row-2{--n:2;--nf:.8}.ig-row-3{--n:3;--nf:.5}
.ig-num{font-family:var(--f-num);font-size:calc(var(--n-size)*var(--nf,1)*var(--p));line-height:.95;font-weight:var(--n-weight,800);letter-spacing:-.03em;color:var(--num-ink,var(--ink));white-space:nowrap}
.ig-u{font-size:.5em;font-weight:600;letter-spacing:0;margin-inline:.06em}
.ig-unit{font-size:.34em;font-weight:600;letter-spacing:0;margin-inline-start:.4em;color:var(--muted)}
.ig-lab{font-size:${u(28)};line-height:1.25;margin-top:${u(10)};font-weight:600}
.ig-note{font-size:${u(23)};color:var(--muted);margin-top:${u(8)};line-height:1.35}
.ig-cmp-row{display:flex;gap:${u(28)};align-items:stretch}
.ig-cmp-4 .ig-cmp-row{flex-wrap:wrap}.ig-cmp-4 .ig-ci{flex:1 1 40%}
.ig-ci{flex:1 1 0;min-width:0}
.ig-ci .ig-lab{margin-top:0}
.ig-ci .ig-num{font-size:calc(var(--n-size)*.62*var(--p));margin-top:${u(8)}}
.ig-cmp-3 .ig-ci .ig-num,.ig-cmp-4 .ig-ci .ig-num{font-size:calc(var(--n-size)*.44*var(--p))}
.ig-vs{align-self:center;flex:none;font-family:var(--f-display);font-size:${u(26)};color:var(--muted);text-transform:uppercase;letter-spacing:.1em}
.ig-track{height:${u(22)};background:var(--ghost);margin-top:${u(16)};border-radius:var(--r,0)}
.ig-fill{display:block;height:100%;background:var(--c1);border-radius:inherit}
.ig-ci1 .ig-fill{background:var(--c2)}.ig-ci2 .ig-fill{background:var(--c3)}.ig-ci3 .ig-fill{background:var(--c4)}
.ig-fig{margin:0}
.ig-svg{display:block;width:calc(var(--svgw,900)*var(--p));max-width:100%;height:auto;margin-inline:0;direction:ltr;overflow:visible}
.ig-iso .ig-svg{margin-inline:0}
.ig-svg text{font-family:var(--f-text)}
.ig-grid{stroke:var(--line);stroke-width:1.5}
.ig-zero{stroke:var(--ink);stroke-width:2.5}
.ig-t{fill:var(--muted)}
.ig-l{fill:var(--ink);font-weight:600}
.ig-v{fill:var(--ink);font-weight:700;font-family:var(--f-num)}
.ig-s0{fill:var(--c1)}.ig-s1{fill:var(--c2)}.ig-s2{fill:var(--c3)}.ig-s3{fill:var(--c4)}.ig-s4{fill:var(--c5)}.ig-s5{fill:var(--c6)}
.ig-slice{stroke:var(--bg);stroke-width:5}
.ig-line{stroke:var(--c1);stroke-width:5;stroke-linejoin:round;stroke-linecap:round}
.ig-area{fill:var(--c1);opacity:.13}
.ig-dot{fill:var(--bg);stroke:var(--c1);stroke-width:4}
.ig-cn{fill:var(--ink);font-family:var(--f-num);font-weight:800}
.ig-on{fill:var(--c1)}.ig-off{fill:var(--ghost)}
.ig-iso figcaption{display:flex;align-items:baseline;flex-wrap:wrap;gap:0 ${u(22)};margin-top:${u(20)}}
.ig-iso .ig-num{font-size:calc(var(--n-size)*.5*var(--p))}
.ig-iso .ig-lab{margin-top:0}
.ig-donut{display:flex;align-items:center;gap:${u(44)}}
.ig-donut .ig-svg{width:${u(380)};flex:none;margin:0}
.ig-legend{list-style:none;flex:1 1 0;min-width:0}
.ig-legend li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:${u(16)};padding:${u(13)} 0;border-bottom:1px solid var(--line);font-size:${u(27)};line-height:1.2}
.ig-legend li:last-child{border-bottom:0}
.ig-sw{width:${u(24)};height:${u(24)};background:var(--c1);border-radius:var(--r-sw,0)}
.ig-sw1{background:var(--c2)}.ig-sw2{background:var(--c3)}.ig-sw3{background:var(--c4)}.ig-sw4{background:var(--c5)}.ig-sw5{background:var(--c6)}
.ig-lv{font-family:var(--f-num);font-weight:700}
.ig-steps{list-style:none;display:flex;flex-direction:column;gap:${u(28)}}
.ig-steps li{position:relative;display:flex;gap:${u(26)};align-items:flex-start}
.ig-steps li:not(:last-child)::after{content:"";position:absolute;inset-inline-start:${u(25)};top:${u(56)};bottom:${u(-26)};width:${u(3)};background:var(--line)}
.ig-dot-n{flex:none;width:${u(52)};height:${u(52)};border-radius:var(--r-dot,50%);background:var(--c1);color:var(--on-c1,#fff);display:grid;place-items:center;font-family:var(--f-num);font-weight:700;font-size:${u(26)}}
.ig-when{font-size:${u(21)};letter-spacing:.1em;text-transform:uppercase;color:var(--muted);font-weight:700}
.ig-st{font-size:${u(30)};font-weight:700;line-height:1.2}
.ig-sx{font-size:${u(25)};color:var(--muted);margin-top:${u(4)};line-height:1.35}
.ig-places{list-style:none}
.ig-places li{display:flex;gap:${u(24)};align-items:center;padding:${u(18)} 0;border-top:1px solid var(--line)}
.ig-places li:last-child{border-bottom:1px solid var(--line)}
.ig-places li>div{flex:1 1 0;min-width:0}
.ig-pin{flex:none;width:${u(28)};height:${u(28)};background:var(--c1);border-radius:50% 50% 50% 0;transform:rotate(-45deg);margin-inline:${u(4)}}
.ig-places .ig-lv{font-size:${u(40)};font-weight:800;white-space:nowrap}
.ig-quote blockquote{margin:0}
.ig-qt{font-family:var(--f-display);font-size:${u(46)};line-height:1.2;font-weight:var(--q-weight,600);text-wrap:balance}
.ig-quote footer{margin-top:${u(20)};font-size:${u(24)};color:var(--muted)}
.ig-by{font-weight:700;color:var(--ink)}
.ig-role::before{content:" · "}
.ig-callout{padding:${u(30)} ${u(36)};background:var(--callout-bg,var(--ghost));border-inline-start:${u(10)} solid var(--accent)}
.ig-callout .ig-bt{font-size:${u(32)};margin-bottom:${u(12)}}
.ig-body p{font-size:${u(30)};line-height:1.45}
.ig-body p+p,.ig-body p+ul,.ig-body ul+p{margin-top:.6em}
.ig-body ul{list-style:none}
.ig-body li{position:relative;padding-inline-start:1.1em;font-size:${u(30)};line-height:1.4}
.ig-body li::before{content:"";position:absolute;inset-inline-start:0;top:.6em;width:.4em;height:.4em;background:var(--accent);border-radius:var(--r-dot,0)}
.ig-textver{flex:none;width:min(100%,860px);background:#fff;color:#14161a;border-radius:10px;padding:28px 32px 32px;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.ig-textver h2{font-size:24px;margin-bottom:12px}
.ig-textver h3{font-size:18px;margin:22px 0 6px}
.ig-textver p,.ig-textver ul,.ig-textver ol,.ig-textver blockquote{margin:6px 0}
.ig-textver ul,.ig-textver ol{padding-inline-start:1.3em}
.ig-textver table{border-collapse:collapse;width:100%;margin:10px 0;font-size:15px}
.ig-textver caption{text-align:start;font-weight:600;padding-bottom:6px}
.ig-textver th,.ig-textver td{border-bottom:1px solid #d9dce1;padding:6px 10px;text-align:start}
.ig-textver thead th{border-bottom:2px solid #14161a}
.ig-textver .num{text-align:end;font-variant-numeric:tabular-nums}
.preview{display:flex;flex-direction:column;align-items:center;gap:14px}
.preview figcaption{font:600 15px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#14161a}
.preview figcaption span{color:#4b5059;font-weight:400}
.previews{flex-direction:row;flex-wrap:wrap;justify-content:center;align-items:flex-start}
@media (max-width:640px){.ig.fmt-web{--k:.52}}
@media print{
  html,body{width:var(--page-w);height:var(--page-h);overflow:hidden}
  body{background:none;padding:0;display:block}
  .ig{box-shadow:none}
  .ig.fmt-web{--k:.62;width:100%}
  html.web-print,html.web-print body{height:auto;overflow:visible}
  .ig-textver,.ig-skip{display:none}
}`;

// Shrink the content in small steps until it fits the page. Runs again after web
// fonts load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function over(m){return m.scrollHeight>m.clientHeight+2||m.scrollWidth>m.clientWidth+2}
function fit(){var bad=0;document.querySelectorAll('.ig[data-fixed]').forEach(function(c){var m=c.querySelector('.ig-main');var s=1;c.style.setProperty('--s','1');while(m&&over(m)&&s>0.5){s=Math.round((s-0.02)*100)/100;c.style.setProperty('--s',String(s));}c.setAttribute('data-scale',String(s));if(m&&over(m))bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickFormat(id) {
  if (!FORMATS[id]) throw new Error(`unknown format "${id}"; use one of: ${FORMAT_IDS.join(', ')}`);
  return id;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const URLISH = /^\s*(source|sources|fonte|fontes|fuente|fuentes|quelle|quellen)\b/i;

/** The graphic and its text version. Every user string is escaped in here or in renderBlocks. */
function card(doc, theme, format, { cardId = 0, zoom } = {}) {
  const lang = doc.lang || 'en';
  const t = strings(lang);
  const locale = lang;
  const f = FORMATS[format];
  const { graphic, textual } = renderBlocks(doc, { locale, t, cardId });
  const sourceLine = doc.source
    ? `<p class="ig-source" dir="auto">${URLISH.test(doc.source) ? '' : `<b>${esc(t.source)}:</b> `}${esc(doc.source)}</p>`
    : doc.ownData
      ? `<p class="ig-source" dir="auto">${esc(t.ownData)}</p>`
      : '';
  const style = f.fluid ? '' : ` style="--w:${cssSide(format, 'w')};--h:${cssSide(format, 'h')};--k:${designK(format)}${zoom ? `;zoom:${zoom}` : ''}"`;
  const article = `<article class="ig theme-${theme.id} fmt-${format}"${f.fluid ? '' : ' data-fixed="1"'}${style} aria-labelledby="ig${cardId}-title">
<header class="ig-head">${doc.kicker ? `<p class="ig-kicker" dir="auto">${esc(doc.kicker)}</p>` : ''}<h1 class="ig-title" id="ig${cardId}-title" dir="auto">${esc(doc.title)}</h1>${doc.subtitle ? `<p class="ig-sub" dir="auto">${esc(doc.subtitle)}</p>` : ''}</header>
<div class="ig-main">
${graphic}
</div>
<footer class="ig-foot">${sourceLine}${doc.footer ? `<p dir="auto">${esc(doc.footer)}</p>` : ''}</footer>
</article>`;
  const text = `<section class="ig-textver" id="ig${cardId}-text" aria-labelledby="ig${cardId}-text-h"><h2 id="ig${cardId}-text-h">${esc(t.textVersion)}: <span dir="auto">${esc(doc.title)}</span></h2>${doc.subtitle ? `<p dir="auto">${esc(doc.subtitle)}</p>` : ''}${textual}${doc.source ? `<p dir="auto">${esc(t.source)}: ${esc(doc.source)}</p>` : doc.ownData ? `<p dir="auto">${esc(t.ownData)}</p>` : ''}</section>`;
  return { article, text, skip: `<a class="ig-skip" href="#ig${cardId}-text">${esc(t.skip)}</a>` };
}

function page({ doc, themes, format, body, webfonts, bodyClass = '' }) {
  const lang = doc.lang || 'en';
  const f = FORMATS[format];
  const pageW = f.fluid ? '210mm' : `${f.w}${f.unit}`;
  const pageH = f.fluid ? '297mm' : `${f.h}${f.unit}`;
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending"${f.fluid ? ' class="web-print"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${doc.subtitle ? `<meta name="description" content="${esc(doc.subtitle)}">` : ''}
${webfonts ? fontLink(themes) : ''}
<style>
${pageRule(format)}
:root{--page-w:${pageW};--page-h:${pageH}}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render one infographic. Options override the document's theme and format. */
export function renderInfographic(doc, { theme, format, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const fmt = pickFormat(format || doc.format || DEFAULT_FORMAT);
  const c = card(doc, t, fmt);
  return page({ doc, themes: [t], format: fmt, body: `${c.skip}\n${c.article}\n${c.text}`, webfonts });
}

/** Render the same infographic in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, format, webfonts = true, width = 380 } = {}) {
  const list = themes.map(pickTheme);
  const fmt = pickFormat(format || doc.format || DEFAULT_FORMAT);
  const f = FORMATS[fmt];
  const zoom = f.fluid ? undefined : (width / (designK(fmt) * 1080)).toFixed(4);
  const body = `<div class="previews" style="display:flex;gap:36px;width:100%;justify-content:center;flex-wrap:wrap;align-items:flex-start">${list
    .map((t, i) => `<figure class="preview">${card(doc, t, fmt, { cardId: i, zoom }).article}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n')}</div>`;
  return page({ doc, themes: list, format: fmt, body, webfonts });
}
