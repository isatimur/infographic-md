// Editorial data: a newspaper data desk. Serif headline and figures, sans labels,
// a red tag on the top edge, a heavy rule under the head, blue charts with one red accent.
import { u } from '../lib/units.mjs';

export default {
  id: 'editorial',
  label: 'Editorial data',
  mood: 'Serif headline and figures, a red tag and heavy rules. Calm, credible, newsroom.',
  fonts: ['Source+Serif+4:wght@400;600;700;800', 'Source+Sans+3:wght@400;600;700'],
  css: `
.theme-editorial{--bg:#ffffff;--ink:#0e1a2b;--muted:#4f5b70;--line:#d3d9e3;--ghost:#e6eaf1;--accent:#c8102e;--c1:#12467a;--c2:#c8102e;--c3:#4f9bd0;--c4:#e0a000;--c5:#6c7b91;--c6:#1f8a70;--on-c1:#ffffff;
  --f-display:"Source Serif 4","Noto Serif","Noto Naskh Arabic","Noto Serif JP",Georgia,serif;--f-text:"Source Sans 3","Noto Sans","Noto Sans Arabic","Noto Sans JP",system-ui,sans-serif;--f-num:"Source Serif 4","Noto Serif",Georgia,serif;
  --pad:76;--t-size:100;--n-size:170;--t-weight:800;--t-track:-.025em;--num-ink:#12467a;--gap:44;--bt-weight:700;--q-weight:500}
.theme-editorial::before{content:"";position:absolute;inset-inline:0;top:0;height:calc(18*var(--k)*1px);background:var(--accent)}
.theme-editorial .ig-head{padding:${u(30)} 0 ${u(30)};border-bottom:${u(4)} solid var(--ink)}
.theme-editorial .ig-kicker{font-size:${u(25)};letter-spacing:.12em}
.theme-editorial .ig-sub{font-family:var(--f-display);font-size:${u(36)};font-weight:400;color:var(--muted)}
.theme-editorial .ig-bt{font-family:var(--f-text);font-size:${u(28)};letter-spacing:.04em;text-transform:uppercase;font-weight:700;padding-top:${u(14)};border-top:${u(2)} solid var(--ink);margin-bottom:${u(20)}}
.theme-editorial .ig-num{font-weight:800;letter-spacing:-.035em}
.theme-editorial .ig-u{font-size:.46em;font-weight:600;vertical-align:.5em;margin-inline:.04em;color:var(--accent)}
.theme-editorial .ig-stat{border-top:${u(2)} solid var(--ink);padding-top:${u(18)}}
.theme-editorial .ig-lab{font-size:${u(29)};font-weight:600}
.theme-editorial .ig-track{height:${u(18)}}
.theme-editorial .ig-bar{rx:0}
.theme-editorial .ig-qt{font-style:italic;position:relative;padding-top:${u(64)}}
.theme-editorial .ig-qt::before{content:"\\201C";position:absolute;top:${u(-8)};inset-inline-start:0;font-size:${u(150)};line-height:1;color:var(--accent);font-style:normal}
.theme-editorial .ig-callout{background:var(--ghost);border-inline-start-width:${u(8)}}
.theme-editorial .ig-foot{border-top:${u(2)} solid var(--ink)}
.theme-editorial .ig-dot-n{font-weight:700}
.theme-editorial .ig-pin{background:var(--accent)}
`,
};
