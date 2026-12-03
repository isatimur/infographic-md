# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `infographic-md` for Claude Code, Cursor, Codex and other agents. The skill asks for numbers and a source, writes a JSON file, validates it, shows theme previews, renders the page and exports a PNG.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `png`, `pdf`, `themes`, `formats` and `icons`.
- Blocks: big number, comparison, isotype row (N of M icons from 13 built-in icons), bar, column, donut and line charts in SVG, timeline, location list, quote, callout and text.
- Honest scales: bars and columns start at zero and are tested for proportional lengths; a line axis starts at zero unless `yMin` says otherwise, and the page says so.
- A source line is required whenever numbers appear, or `"ownData": true`. Numbers must be JSON numbers and are never rounded by the engine.
- Number formatting with Intl for the page language: number, compact, percent and currency.
- Formats: 1080x3000, 1080x1350, 1080x1920, A3, A4, US Letter and a responsive web page.
- Accessible text version of every page, with a sentence per block and a data table per chart.
- Five themes: `editorial`, `warm`, `bold`, `isotype` and `swiss`.
- Six fictional examples, one in Portuguese.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/infographic-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/infographic-md/releases/tag/v0.1.0
