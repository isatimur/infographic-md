# Infographic JSON

One infographic is one JSON object. The JSON Schema is in [../schema.json](../schema.json). `validate` checks everything below, plus rules a schema cannot say.

## Top level

| Field | Required | Limit | What it holds |
| --- | --- | --- | --- |
| `title` | yes | 120 | The headline. |
| `blocks` | yes | 1 to 16 | The blocks, in reading order. |
| `subtitle` | no | 240 | One line of context. |
| `kicker` | no | 40 | A small label above the title. |
| `source` | when numbers appear | 240 | Where the numbers come from. The page writes "Source:" for you. |
| `ownData` | no | | `true` when the numbers are the author's own. Replaces `source`. |
| `footer` | no | 120 | A line at the foot: a name, a link. |
| `theme` | no | | `editorial`, `warm`, `bold`, `isotype` or `swiss`. Default `editorial`. |
| `format` | no | | `long`, `feed`, `story`, `a3`, `a4`, `letter` or `web`. Default `feed`. |
| `lang` | no | | A language tag: `en`, `pt-PT`, `ar`. Sets number format and direction. |

## Number options

These fields work on `bigNumber`, `comparison`, the four charts and `locations`.

| Field | What it does |
| --- | --- |
| `format` | `number` (default), `compact` (1.2M), `percent` (write 42 for 42 %) or `currency`. |
| `decimals` | 0 to 4. By default the page shows the decimals your numbers have, and never rounds. |
| `currency` | A three-letter code such as `EUR`. Required with `"format": "currency"`. |
| `unit` | Up to 12 characters, such as `km` or `kg`. |

## Blocks

Every block has a `type`.

- **`bigNumber`**: `value`, `label` (required), `note`. Up to three in a row share a line.
- **`comparison`**: `items` (two to four of `label`, `value` of 0 or more, `note`), `title`. Bars are drawn from zero, in proportion.
- **`isotype`**: `n`, `of` (whole numbers, `of` up to 100), `icon`, `label` (required), `title`, `note`. Icons: person, home, tree, drop, bolt, book, heart, leaf, coin, star, bus, sun, bike (`node "ENGINE" icons`).
- **`bar`**, **`column`**, **`line`**, **`donut`**: `title` and `data` (required): a list of `label` and `value`. Up to 12 points (bar, column), 24 (line), 6 (donut). Donut values are 0 or more and must not all be zero. `line` has `yMin`: start the axis there instead of at zero (it must be at or below the lowest value, and the page says so). `donut` has `showTotal`.
- **`timeline`**: `steps` (two to eight of `title`, `text`, `when`), `title`.
- **`locations`**: `items` (one to eight of `name`, `detail`, `value`), `title`.
- **`quote`**: `text` (required), `by`, `role`. Use only words the user supplied.
- **`callout`** and **`text`**: `text` (required), `title`. A blank line starts a paragraph and lines that start with `- ` form a list.

## The source rule

A page with any number needs `source` or `"ownData": true`. A number is a `bigNumber`, `comparison`, `isotype`, chart, or a `locations` item with a `value`.

## Scales

- Bars and columns always start at zero. Negative values hang from the zero line.
- A line starts at zero unless you set `yMin`.
- A donut draws each value as a share of the total of the values you gave.
