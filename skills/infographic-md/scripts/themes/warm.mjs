// NGO warm: a friendly annual-report look. Rounded grotesque headline on a marigold
// band, soft shapes, round bars and a green, marigold and rose palette.
import { u } from '../lib/units.mjs';

export default {
  id: 'warm',
  label: 'NGO warm',
  mood: 'A marigold header band, round shapes and friendly type. Human, hopeful, community.',
  fonts: ['Bricolage+Grotesque:wght@400;600;700;800', 'Nunito+Sans:wght@400;600;700;800'],
  css: `
.theme-warm{--bg:#ffffff;--ink:#12302f;--muted:#4c6463;--line:#d9e6e1;--ghost:#e7f1ec;--accent:#e2435a;--c1:#0e7c6b;--c2:#f2a900;--c3:#e2435a;--c4:#3a86c8;--c5:#8cc63f;--c6:#7a5a3c;--on-c1:#ffffff;
  --f-display:"Bricolage Grotesque","Noto Sans","Noto Sans Arabic","Noto Sans JP",system-ui,sans-serif;--f-text:"Nunito Sans","Noto Sans","Noto Sans Arabic","Noto Sans JP",system-ui,sans-serif;--f-num:"Bricolage Grotesque","Noto Sans",system-ui,sans-serif;
  --pad:70;--t-size:96;--n-size:170;--t-weight:800;--t-track:-.03em;--num-ink:#0e7c6b;--gap:42;--r:999px;--r-sw:50%;--q-weight:700;--callout-bg:#fff0c2;--pk:calc(var(--pad)*var(--k)*1px)}
.theme-warm .ig-head{position:relative;overflow:hidden;margin:calc(-1*var(--pk)) calc(-1*var(--pk)) ${u(44)};padding:calc(var(--pk) - ${u(4)}) var(--pk) ${u(50)};background:#f7b500;color:#12302f;border-radius:0 0 ${u(64)} ${u(64)}}
.theme-warm .ig-head::after{content:"";position:absolute;inset-inline-end:${u(-70)};top:${u(-90)};width:${u(300)};height:${u(300)};border-radius:50%;background:#e2435a;opacity:.9;z-index:0}
.theme-warm .ig-head::before{content:"";position:absolute;inset-inline-end:${u(150)};top:${u(150)};width:${u(110)};height:${u(110)};border-radius:50%;background:#0e7c6b;opacity:.9;z-index:0}
.theme-warm .ig-head>*{position:relative;z-index:1}
.theme-warm .ig-title{max-width:84%}
.theme-warm .ig-kicker{display:inline-block;background:#12302f;color:#fff;padding:${u(8)} ${u(20)};border-radius:999px;font-size:${u(22)};letter-spacing:.1em}
.theme-warm .ig-sub{color:#12302f;font-weight:600;max-width:84%}
.theme-warm .ig-bt{font-size:${u(40)};letter-spacing:-.01em}
.theme-warm .ig-bt::before{content:"";display:inline-block;width:${u(18)};height:${u(18)};border-radius:50%;background:var(--c2);margin-inline-end:${u(14)};vertical-align:.12em}
.theme-warm .ig-stat{background:var(--ghost);border-radius:${u(34)};padding:${u(30)} ${u(30)} ${u(28)}}
.theme-warm .ig-row-1 .ig-stat{padding:${u(34)} ${u(40)}}
.theme-warm .ig-stat:nth-child(2){background:#fff0c2}
.theme-warm .ig-stat:nth-child(3){background:#fde1e5}
.theme-warm .ig-stat:nth-child(2) .ig-num{color:#9a6b00}
.theme-warm .ig-stat:nth-child(3) .ig-num{color:#c4243c}
.theme-warm .ig-u{font-size:.5em;vertical-align:.35em}
.theme-warm .ig-bar{rx:14px}
.theme-warm .ig-slice{stroke-width:8}
.theme-warm .ig-track{height:${u(28)}}
.theme-warm .ig-dot{stroke-width:5}
.theme-warm .ig-qt{font-size:${u(50)};color:#0e5b4f}
.theme-warm .ig-quote{background:var(--ghost);border-radius:${u(40)};padding:${u(40)} ${u(46)}}
.theme-warm .ig-quote blockquote{border-inline-start:${u(8)} solid var(--c2);padding-inline-start:${u(30)}}
.theme-warm .ig-callout{border-radius:${u(34)};border-inline-start:0;padding:${u(34)} ${u(40)}}
.theme-warm .ig-pin{background:var(--accent)}
.theme-warm .ig-places li{border-top:0;border-bottom:${u(2)} dashed var(--c1)}
.theme-warm .ig-foot{border-top:0;background:var(--ghost);margin-inline:calc(-1*var(--pk));margin-bottom:calc(-1*var(--pk));padding:${u(24)} var(--pk);font-size:${u(23)};color:#27504d}
`,
};
