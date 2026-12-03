# infographic-md

[![CI](https://github.com/isatimur/infographic-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/infographic-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/infographic-md)](https://github.com/isatimur/infographic-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/infographic-md/)

Give your agent the numbers and the story, get an infographic for print and social media.

![A fictional library year as a long infographic in the editorial theme: big numbers, a column chart, a donut and a timeline](site/shots/library-year.jpg)

infographic-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/infographic-md/

## What it does

- Turns your numbers and notes into one JSON file, and the JSON into one HTML page, exact to the pixel or the paper size.
- Draws big numbers, comparisons, icon rows (N of M), bar, column, donut and line charts, timelines, location lists, quotes and callouts.
- Keeps charts honest: bars start at zero, lengths are in proportion, and the engine never invents a number.
- Asks for a source line whenever numbers appear. Or you flag the data as your own.
- Formats: 1080x3000, 1080x1350, 1080x1920, A3, A4, US Letter and a responsive web page. PNG and PDF export when Playwright is installed.
- Formats numbers for the page language with Intl: `12 480` and `14,5%` in Portuguese, `4,120` and `42%` in English.
- Ships an accessible text version of every page: sentences and a data table per chart.
- Five themes, each with its own type and layout. Escapes all user text. Right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/infographic-md
/plugin install infographic-md@infographic-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/infographic-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/infographic-md render infographic.json --out infographic.html
```

## Ask your agent

> Make a feed post from these numbers: 46,210 books borrowed, 6,300 members, loans by month. The source is our 2025 annual report.

The skill will:

1. Ask for the numbers, their source and where the page will be used.
2. Write a small JSON file and validate it.
3. Show three themes side by side, so you can pick one.
4. Render the page, export a PNG, and look at it before it reports back.

The skill never invents a number. A page with numbers and no source does not validate.

## Themes

| | | |
| --- | --- | --- |
| ![Editorial theme](site/shots/library-year.jpg) **editorial**: newsroom data desk | ![Warm theme](site/shots/river-cleanup.jpg) **warm**: NGO annual report | ![Bold theme](site/shots/bike-commute.jpg) **bold**: tech poster |
| ![Isotype theme](site/shots/school-travel.jpg) **isotype**: retro picture statistics | ![Swiss theme](site/shots/water-use.jpg) **swiss**: minimal grid | ![Portuguese example](site/shots/ciclovia-vale-verde.jpg) A Portuguese example |

More in [skills/infographic-md/references/themes.md](skills/infographic-md/references/themes.md). All example data is fictional.

## Use the CLI

From a clone, run `node cli/infographic-md.mjs <command>`.

```text
infographic-md validate <infographic.json>
infographic-md render   <infographic.json> [--theme <id>] [--format <id>] [--out infographic.html]
infographic-md preview  <infographic.json> [--themes a,b,c] [--format <id>] [--out previews.html]
infographic-md png      <infographic.html> [--out infographic.png] [--scale 2]   # needs Playwright
infographic-md pdf      <infographic.html> [--out infographic.pdf]               # needs Playwright
infographic-md themes | formats | icons
```

The input format is in [skills/infographic-md/references/schema.md](skills/infographic-md/references/schema.md) and [schema/infographic-md.schema.json](schema/infographic-md.schema.json). The six examples in [examples/](examples/) are fictional.

## Develop

```bash
npm test             # engine, chart, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x fixed format prints on one page (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
