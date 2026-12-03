// Minimal Swiss: grid, hairlines and white space. One grotesque, tight and flush left,
// black figures, one vermilion accent, small monospace labels.
import { u } from '../lib/units.mjs';

export default {
  id: 'swiss',
  label: 'Minimal Swiss',
  mood: 'White page, black type flush left, one vermilion accent, hairlines. Quiet and exact.',
  fonts: ['Archivo:wght@400;500;600;800', 'IBM+Plex+Mono:wght@400;500'],
  css: `
.theme-swiss{--bg:#ffffff;--ink:#0b0b0b;--muted:#656565;--line:#d6d6d6;--ghost:#ededed;--accent:#ff3d00;--c1:#0b0b0b;--c2:#ff3d00;--c3:#8f8f8f;--c4:#4a4a4a;--c5:#c4c4c4;--c6:#ff9a7a;--on-c1:#ffffff;
  --f-display:"Archivo","Helvetica Neue",Helvetica,"Noto Sans","Noto Sans Arabic","Noto Sans JP",Arial,sans-serif;--f-text:"Archivo","Helvetica Neue",Helvetica,"Noto Sans","Noto Sans Arabic","Noto Sans JP",Arial,sans-serif;--f-num:"Archivo","Helvetica Neue",Helvetica,"Noto Sans",Arial,sans-serif;
  --pad:80;--t-size:118;--n-size:180;--t-weight:800;--t-track:-.05em;--n-weight:800;--num-ink:#0b0b0b;--gap:50;--q-weight:500;--bt-weight:600;--callout-bg:transparent;--r-dot:50%}
.theme-swiss .ig-head{padding-bottom:${u(36)}}
.theme-swiss .ig-title{line-height:.92;max-width:92%}
.theme-swiss .ig-kicker{font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:500;letter-spacing:.08em;font-size:${u(22)}}
.theme-swiss .ig-sub{font-size:${u(34)};font-weight:400;max-width:78%;color:var(--ink);line-height:1.28;margin-top:${u(26)}}
.theme-swiss .ig-main>.ig-block{border-top:${u(3)} solid var(--ink);padding-top:${u(20)}}
.theme-swiss .ig-bt{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:${u(22)};font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-bottom:${u(24)}}
.theme-swiss .ig-num{letter-spacing:-.055em}
.theme-swiss .ig-u{color:var(--accent);font-size:.44em;vertical-align:.62em;font-weight:600}
.theme-swiss .ig-lab{font-weight:500;font-size:${u(28)}}
.theme-swiss .ig-note{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:${u(20)}}
.theme-swiss .ig-svg text{font-family:"IBM Plex Mono",ui-monospace,monospace}
.theme-swiss .ig-l{font-weight:500}
.theme-swiss .ig-v{font-weight:500}
.theme-swiss .ig-bar{rx:0}
.theme-swiss .ig-grid{stroke-width:1}
.theme-swiss .ig-ci1 .ig-fill{background:var(--accent)}
.theme-swiss .ig-ci1 .ig-num{color:var(--accent)}
.theme-swiss .ig-track{height:${u(14)}}
.theme-swiss .ig-slice{stroke-width:4}
.theme-swiss .ig-dot{stroke-width:5}
.theme-swiss .ig-on{fill:var(--c1)}
.theme-swiss .ig-off{fill:#e3e3e3}
.theme-swiss .ig-iso .ig-num{color:var(--accent)}
.theme-swiss .ig-legend li{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:${u(22)}}
.theme-swiss .ig-dot-n{font-weight:600}
.theme-swiss .ig-steps li:not(:last-child)::after{background:var(--ink);width:${u(2)}}
.theme-swiss .ig-when{font-family:"IBM Plex Mono",ui-monospace,monospace;color:var(--accent)}
.theme-swiss .ig-st{font-weight:600}
.theme-swiss .ig-pin{background:var(--accent)}
.theme-swiss .ig-places li{border-top:${u(1)} solid var(--ink)}
.theme-swiss .ig-qt{font-size:${u(54)};letter-spacing:-.03em;line-height:1.1;max-width:92%}
.theme-swiss .ig-qt::before{content:"\\201C";color:var(--accent);margin-inline-end:.05em}
.theme-swiss .ig-callout{border-inline-start:0;border-top:${u(8)} solid var(--accent);padding:${u(22)} 0 0}
.theme-swiss .ig-foot{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:${u(19)};border-top:${u(3)} solid var(--ink)}
`,
};
