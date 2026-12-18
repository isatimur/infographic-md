---
name: infographic-md
description: Turn the user's numbers and story into an infographic for print and social media, as one HTML file with PNG and PDF export. Big numbers, comparisons, icon rows, bar, column, donut and line charts, timelines and quotes. Use when the user wants an infographic, a data poster, a one-page report graphic, a social post or story with statistics, or asks to make figures look good for sharing or print.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/infographic-md/
  repository: https://github.com/isatimur/infographic-md
---

# infographic-md

Turn the user's numbers and story into one infographic. The output is one HTML file. It holds the graphic at its exact size and a text version with data tables. The user can export a PNG or a PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/infographic-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/infographic-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/infographic-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/infographic-md.mjs`.

## Rules

- **Never invent numbers.** Use only the figures the user gives. Do not round, estimate, project or fill gaps. Do not add percentages, totals or trends the user did not state. If a number is missing, ask.
- **Every infographic with numbers needs a source line.** Ask where the numbers come from and put the answer in `source`. If the numbers are the user's own (a household, a team, a hobby), set `"ownData": true` and leave `source` out. `validate` refuses a page with numbers and neither.
- **Write numbers as JSON numbers**: `4120`, not `"4,120"`. The engine formats them for the language in `lang`.
- **Keep the user's words.** Fix spelling. Do not add claims, slogans or quotes. A `quote` block holds a quote the user supplied.
- **Keep the user's files.** Do not overwrite or delete their data or JSON.
- Write the page in the user's language. Set `lang` (`pt-PT`, `de`, `ar` ...): it sets the number format and the text direction. Arabic, Hebrew, Persian and Urdu read right to left.
- Demo or sample data must say so in the `source` line ("Fictional data, invented for this example.").

## Workflow

### 1. Collect the story and the numbers

Ask in one message for what you do not have yet:

- the headline, and one line of context (`title`, `subtitle`);
- the numbers with their labels and units, and where they come from;
- where it will be used: Instagram or LinkedIn feed, story, a long scroll post, a poster, or a web page. That picks the `format`.

If the user says "no questions", take the defaults: theme `editorial`, format `feed`, and say which you took. If numbers have no source, you cannot take a default: ask, or set `ownData` only when the user says the data is their own.

### 2. Pick the blocks

Show each number with the block that fits it. Details and every field are in [references/schema.md](references/schema.md).

| The user has | Block |
| --- | --- |
| One headline figure | `bigNumber` (three in a row share a line) |
| Two to four values to set side by side | `comparison` |
| "7 out of 10 ..." | `isotype` (N of M icons from the built-in set) |
| Categories with values | `bar` (long labels) or `column` (few short labels, a time of year) |
| Parts of a whole | `donut` (two to six parts) |
| A value over time | `line` |
| Steps or dates | `timeline` |
| Places, with or without a value | `locations` |
| Words from a person | `quote` |
| A note, a call to action | `callout` or `text` |

Use four to eight blocks. More than that shrinks the type. The first block should be the number that matters most.

### 3. Write the JSON

Write `infographic.json` next to the user's data.

```json
{
  "title": "A year at Northgate Library",
  "subtitle": "What a small town borrowed in 2025.",
  "source": "Northgate Library annual report, 2025",
  "theme": "editorial",
  "format": "feed",
  "lang": "en",
  "blocks": [
    { "type": "bigNumber", "value": 46210, "label": "books borrowed" },
    { "type": "bar", "title": "Loans by branch", "data": [
      { "label": "Main", "value": 31200 },
      { "label": "Harbour", "value": 15010 }
    ] }
  ]
}
```

### 4. Validate

```bash
node "ENGINE" validate infographic.json
```

Fix every error and run it again. Read the warnings too.

### 5. Show the themes

Skip this step when the user named a theme. Otherwise render three themes side by side and ask the user to pick one. All five are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview infographic.json --themes editorial,warm,swiss --out previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 6. Render and export

```bash
node "ENGINE" render infographic.json --theme editorial --format feed --out infographic.html
node "ENGINE" png infographic.html --out infographic.png --scale 2
node "ENGINE" pdf infographic.html --out infographic.pdf
```

`png` and `pdf` need Playwright. If it is missing, the command says so: tell the user to open the HTML file and print or screenshot it, or install Playwright.

Formats (`node "ENGINE" formats`): `long` 1080x3000, `feed` 1080x1350, `story` 1080x1920, `a3`, `a4`, `letter`, and `web` (a responsive page). Look at the PNG before you report. If the engine warns that the content did not fit, cut a block or pick a taller format.

### 7. The web version

The HTML file also holds a **text version** below the graphic: a sentence per block and a data table per chart, for screen readers and for people who want the exact figures. For a page to publish, render `--format web`: it reflows on small screens.

## Report back

Tell the user the output paths, the theme and the format, the source line you used, and any warnings. Keep it short.

## Troubleshooting

- **"needs a source line".** Ask where the numbers come from, or set `"ownData": true` if they are the user's own.
- **Text looks small.** Too many blocks, so the type shrank to fit. Cut blocks or use `--format long`.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **A bar chart looks flat.** Bars always start at zero. That is on purpose: it keeps the lengths honest. For a line chart a `yMin` moves the axis, and the page says so.

## Related skills

When the job grows past infographic-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/infographic-md.

- `sciposter-md`, when the numbers are research results for a poster: `/plugin install sciposter-md@artifacts`
- `whitepaper-md`, when the chart goes into a whitepaper: `/plugin install whitepaper-md@artifacts`
- `newsletter-md`, when the chart goes into a newsletter: `/plugin install newsletter-md@artifacts`

From other collections:

- `motion-graphics` from heygen-com/hyperframes, when the chart needs to move, as a video: `npx skills add heygen-com/hyperframes --skill motion-graphics`
