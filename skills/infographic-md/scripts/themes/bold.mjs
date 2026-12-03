// Tech bold: a dark terminal poster. Tight grotesque headline, monospace figures,
// a faint grid, acid lime as the signal colour.
import { u } from '../lib/units.mjs';

export default {
  id: 'bold',
  label: 'Tech bold',
  mood: 'Near-black page, acid lime, monospace figures on a faint grid. Loud and technical.',
  fonts: ['Space+Grotesk:wght@400;500;700', 'JetBrains+Mono:wght@400;600;800'],
  css: `
.theme-bold{--bg:#0a0b10;--ink:#f3f5f8;--muted:#9aa1b2;--line:#2a2f3d;--ghost:#1c202b;--accent:#c6ff3d;--c1:#c6ff3d;--c2:#38dcff;--c3:#ff4fa3;--c4:#ffb020;--c5:#9a8cff;--c6:#4dffb8;--on-c1:#0a0b10;
  --f-display:"Space Grotesk","Noto Sans","Noto Sans Arabic","Noto Sans JP",system-ui,sans-serif;--f-text:"Space Grotesk","Noto Sans","Noto Sans Arabic","Noto Sans JP",system-ui,sans-serif;--f-num:"JetBrains Mono","Noto Sans Mono",ui-monospace,monospace;
  --pad:68;--t-size:108;--n-size:158;--t-weight:700;--t-track:-.045em;--n-weight:800;--num-ink:#c6ff3d;--gap:40;--r-dot:4px;--q-weight:500;--callout-bg:transparent;
  background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:calc(54*var(--k)*1px) calc(54*var(--k)*1px);background-position:calc(var(--pad)*var(--k)*1px) calc(var(--pad)*var(--k)*1px)}
.theme-bold .ig-head{padding-bottom:${u(30)};border-bottom:${u(3)} solid var(--accent);background:var(--bg);margin-inline:calc(-1*var(--pad)*var(--k)*1px);padding-inline:calc(var(--pad)*var(--k)*1px)}
.theme-bold .ig-kicker{font-family:var(--f-num);font-size:${u(23)};letter-spacing:.06em;font-weight:600}
.theme-bold .ig-kicker::before{content:"// ";opacity:.7}
.theme-bold .ig-title{text-transform:uppercase;line-height:.96}
.theme-bold .ig-sub{font-family:var(--f-num);font-size:${u(25)};line-height:1.45}
.theme-bold .ig-main>.ig-block{background:var(--bg);box-shadow:0 0 0 ${u(14)} var(--bg)}
.theme-bold .ig-bt{font-family:var(--f-num);font-size:${u(25)};letter-spacing:.06em;text-transform:uppercase;font-weight:600;color:var(--muted)}
.theme-bold .ig-bt::before{content:"";display:inline-block;width:${u(16)};height:${u(16)};background:var(--accent);margin-inline-end:${u(14)}}
.theme-bold .ig-num{letter-spacing:-.06em}
.theme-bold .ig-u{font-size:.42em;color:var(--c2);vertical-align:.7em}
.theme-bold .ig-unit{font-family:var(--f-num)}
.theme-bold .ig-lab{font-family:var(--f-num);font-size:${u(24)};font-weight:400;text-transform:uppercase;letter-spacing:.05em;color:var(--ink)}
.theme-bold .ig-note{font-family:var(--f-num);font-size:${u(21)}}
.theme-bold .ig-stat{border-inline-start:${u(5)} solid var(--accent);padding-inline-start:${u(22)}}
.theme-bold .ig-stat:nth-child(2){border-color:var(--c2)}
.theme-bold .ig-stat:nth-child(2) .ig-num{color:var(--c2)}
.theme-bold .ig-stat:nth-child(3){border-color:var(--c3)}
.theme-bold .ig-stat:nth-child(3) .ig-num{color:var(--c3)}
.theme-bold .ig-iso .ig-num{color:var(--accent)}
.theme-bold .ig-svg text{font-family:var(--f-num)}
.theme-bold .ig-l{font-weight:400}
.theme-bold .ig-bar{rx:0}
.theme-bold .ig-grid{stroke-dasharray:3 7}
.theme-bold .ig-area{opacity:.18}
.theme-bold .ig-slice{stroke-width:7}
.theme-bold .ig-legend li{font-family:var(--f-num);font-size:${u(23)}}
.theme-bold .ig-off{fill:#222737}
.theme-bold .ig-dot-n{color:#0a0b10;font-weight:800}
.theme-bold .ig-steps li:not(:last-child)::after{background:var(--accent);opacity:.4}
.theme-bold .ig-qt{font-size:${u(48)};letter-spacing:-.02em;color:var(--ink)}
.theme-bold .ig-quote blockquote{border-inline-start:${u(8)} solid var(--accent);padding-inline-start:${u(30)}}
.theme-bold .ig-callout{border:${u(3)} solid var(--accent);border-inline-start-width:${u(3)}}
.theme-bold .ig-callout .ig-bt{color:var(--accent)}
.theme-bold .ig-pin{background:var(--accent)}
.theme-bold .ig-foot{font-family:var(--f-num);font-size:${u(20)};background:var(--bg);margin-inline:calc(-1*var(--pad)*var(--k)*1px);padding-inline:calc(var(--pad)*var(--k)*1px);margin-bottom:calc(-1*var(--pad)*var(--k)*1px);padding-bottom:calc(var(--pad)*var(--k)*1px);border-top:${u(3)} solid var(--accent)}
`,
};
