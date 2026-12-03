// Retro isotype: after the Vienna picture statistics of the 1930s. Geometric sans
// in capitals, a framed greige sheet, flat red, blue and yellow, thick black rules.
import { u } from '../lib/units.mjs';

export default {
  id: 'isotype',
  label: 'Retro isotype',
  mood: 'Framed greige sheet, flat red, blue and yellow, geometric capitals. Picture statistics, 1930s.',
  fonts: ['Jost:wght@400;500;700;800'],
  css: `
.theme-isotype{--bg:#e7e4da;--ink:#16161a;--muted:#4e4e52;--line:#16161a;--ghost:#c7c3b4;--accent:#d7261e;--c1:#1c4e9a;--c2:#d7261e;--c3:#efb11b;--c4:#16161a;--c5:#2e7d50;--c6:#85857f;--on-c1:#ffffff;
  --f-display:"Jost","Futura","Century Gothic","Noto Sans","Noto Sans Arabic","Noto Sans JP",sans-serif;--f-text:"Jost","Futura","Century Gothic","Noto Sans","Noto Sans Arabic","Noto Sans JP",sans-serif;--f-num:"Jost","Futura","Noto Sans",sans-serif;
  --pad:86;--t-size:104;--n-size:164;--t-weight:800;--t-track:0;--n-weight:800;--num-ink:#d7261e;--gap:40;--q-weight:700;--bt-weight:800;--callout-bg:#efb11b}
.theme-isotype::before{content:"";position:absolute;inset:calc(26*var(--k)*1px);border:calc(5*var(--k)*1px) solid var(--ink);pointer-events:none}
.theme-isotype .ig-head{padding-bottom:${u(26)};border-bottom:${u(14)} solid var(--ink);position:relative}
.theme-isotype .ig-head::after{content:"";position:absolute;inset-inline:0;bottom:${u(-26)};height:${u(4)};background:var(--ink)}
.theme-isotype .ig-kicker{color:var(--accent);font-size:${u(26)};letter-spacing:.2em}
.theme-isotype .ig-title{text-transform:uppercase;line-height:.98}
.theme-isotype .ig-sub{font-size:${u(32)};font-weight:500;color:var(--ink);margin-top:${u(18)}}
.theme-isotype .ig-bt{text-transform:uppercase;letter-spacing:.1em;font-size:${u(32)};display:flex;align-items:center;gap:${u(18)}}
.theme-isotype .ig-bt::before{content:"";flex:none;width:${u(26)};height:${u(26)};background:var(--c2)}
.theme-isotype .ig-bt::after{content:"";flex:1;height:${u(4)};background:var(--ink)}
.theme-isotype .ig-num{letter-spacing:-.02em}
.theme-isotype .ig-u{font-size:.46em}
.theme-isotype .ig-lab{text-transform:uppercase;letter-spacing:.08em;font-size:${u(25)};font-weight:700}
.theme-isotype .ig-stat{border-top:${u(8)} solid var(--c1);padding-top:${u(16)}}
.theme-isotype .ig-stat:nth-child(2){border-color:var(--c2)}
.theme-isotype .ig-stat:nth-child(3){border-color:var(--c3)}
.theme-isotype .ig-stat:nth-child(1) .ig-num{color:var(--c1)}
.theme-isotype .ig-stat:nth-child(3) .ig-num{color:var(--ink)}
.theme-isotype .ig-track{height:${u(30)};background:var(--ghost)}
.theme-isotype .ig-ci0 .ig-fill{background:var(--c1)}
.theme-isotype .ig-ci1 .ig-fill{background:var(--c2)}
.theme-isotype .ig-ci1 .ig-num{color:var(--c1)}
.theme-isotype .ig-ci0 .ig-num{color:var(--c2)}
.theme-isotype .ig-bar{rx:0}
.theme-isotype .ig-grid{stroke:var(--ghost);stroke-width:2}
.theme-isotype .ig-zero{stroke-width:5}
.theme-isotype .ig-slice{stroke:var(--bg);stroke-width:6}
.theme-isotype .ig-line{stroke-width:7}
.theme-isotype .ig-on{fill:var(--c1)}
.theme-isotype .ig-iso .ig-num{color:var(--c2)}
.theme-isotype .ig-dot-n{border-radius:0;font-weight:800}
.theme-isotype .ig-steps li:not(:last-child)::after{background:var(--ink);width:${u(5)}}
.theme-isotype .ig-st{text-transform:uppercase;letter-spacing:.04em}
.theme-isotype .ig-pin{background:var(--c2);border-radius:50%;transform:none}
.theme-isotype .ig-places li{border-top:${u(3)} solid var(--ink)}
.theme-isotype .ig-places li:last-child{border-bottom:${u(3)} solid var(--ink)}
.theme-isotype .ig-quote blockquote{border-top:${u(8)} solid var(--ink);border-bottom:${u(8)} solid var(--ink);padding:${u(28)} 0}
.theme-isotype .ig-qt{text-transform:uppercase;font-size:${u(42)};letter-spacing:.01em}
.theme-isotype .ig-callout{border:${u(6)} solid var(--ink);color:var(--ink);padding:${u(28)} ${u(34)}}
.theme-isotype .ig-callout .ig-bt{text-transform:uppercase}
.theme-isotype .ig-callout .ig-bt::before,.theme-isotype .ig-callout .ig-bt::after{display:none}
.theme-isotype .ig-foot{border-top:${u(4)} solid var(--ink);color:var(--ink);font-weight:500}
.theme-isotype .ig-legend li{border-bottom:${u(3)} solid var(--ink);font-weight:600}
`,
};
