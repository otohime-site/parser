# Otohime Parser

[Otohime](https://otohi.me/) uses this parser in its React bookmarklet and
Node.js server to extract player profiles and chart scores from maimai DX NET.

The `dx_intl` module supports both Japanese and International pages, with test
coverage through maimai DX MAGiCAL.

## Usage

```sh
pnpm add @otohime-site/parser
```

Your application handles sign-in and fetches the pages. Both parsers accept
an HTML string or a DOM `Document` and return results synchronously.

### Browser

```ts
import { parsePlayer, parseScores } from "@otohime-site/parser/dx_intl"

// On the DX NET home page
const player = parsePlayer(document)
console.log(player.card_name, player.rating)

// Fetch all MASTER charts from the same site
const response = await fetch(
  "/maimai-mobile/record/musicGenre/search/?genre=99&diff=3",
)
const scoresHtml = await response.text()
const scores = parseScores(scoresHtml)
for (const chart of scores) {
  console.log(chart.title, chart.level, chart.score)
}
```

### Node.js

Otohime's server uses `linkedom` to provide the global `DOMParser` required
for HTML strings. Install it with `pnpm add linkedom` and set it up once
before parsing the HTML you fetched.

```js
import { parsePlayer, parseScores } from "@otohime-site/parser/dx_intl"
import { DOMParser } from "linkedom"

globalThis.DOMParser = DOMParser

const player = parsePlayer(homeHtml)
const allCharts = parseScores(scoresHtml, { includeUnplayed: true })
```

If you already have a `Document`, pass it directly without setting a global.

## Player profiles

Use `parsePlayer(content)` for the home page (`/maimai-mobile/home/`).
It reads long titles from both the original HTML and the scrolling marquee
that DX NET creates in the browser.

Every `Player` has `card_name`, `title`, `trophy`, `rating`, `rating_legacy` and `icon`.
Check for `grade` to distinguish older profiles from those with ranks.
A player with ranks can still have a rating carried over from a previous
version (`rating_legacy: true`).

The `icon` is the image's 16-character filename without the `.png`
extension, e.g. `513dc5cb9f0ca1c7`.

```ts
if ("grade" in player) {
  console.log(player.grade) // PlayerWithGrade
} else {
  console.log(player.course_rank, player.class_rank) // PlayerWithRanks
}
```

For the friend code page (`/maimai-mobile/friend/userFriendCode/`), pass
`"friend_code"` to require the extra field. The parser preserves leading
zeros and throws if the code is missing or invalid.

```ts
const profile = parsePlayer(friendCodeHtml, "friend_code")
console.log(profile.friend_code) // 13-digit string, e.g. "0034567890123"
```

## Chart scores

Use `parseScores(content, options?)` on a score search page such as
`/maimai-mobile/record/musicGenre/search/?genre=99&diff=3` (all genres,
MASTER). Each call reads only the charts on that page.

By default, the result is a `ChartWithScore[]` containing only played charts.
Set `includeUnplayed: true` to get a `ChartEntry[]` containing both played
and unplayed charts. Check for the `score` property to tell them apart.
A chart played only before maimai DX can have a `dx_score` of zero.

```ts
const charts = parseScores(scoresHtml, { includeUnplayed: true })
for (const chart of charts) {
  if ("score" in chart) {
    console.log(chart.title, chart.score, chart.dx_score, chart.max_dx_score)
  } else {
    console.log(chart.title, "Unplayed")
  }
}
```

The `score` is an achievement percentage, so `99.4738%` becomes `99.4738`.
The `difficulty` values 0–4 correspond to BASIC, ADVANCED, EXPERT, MASTER,
and Re:MASTER, respectively.

The parser numbers categories from 1 by counting genre headers in page order.
A missing header can shift every subsequent number. The `categoryCount`
option sets the highest allowed category number (default `6`).

Both parsers throw an `Error` when required data is missing or fails
validation. For example, a played chart must include a DX score and a
positive maximum divisible by three.

## TypeScript and naming

Import types from `@otohime-site/parser/dx_intl`, the same path as the
functions. The original `PlayerParseResult*` and `ScoresParseEntry*` names
remain available as aliases.

Result fields use snake_case to match Otohime's GraphQL schema and
PostgreSQL columns. Use camelCase for local variables, functions, and
options, PascalCase for types, and UPPER_SNAKE_CASE for module constants.
Keep shared game identifiers such as `dx_intl` unchanged.

## Development

Use Node.js 26 and the pnpm version pinned in `package.json`. The build
also requires `jq`.

```sh
pnpm install
pnpm test          # Vitest with type tests and coverage
pnpm typecheck     # Check source, tests, and Vitest config with TypeScript 7
pnpm lint          # Type-aware Oxlint
pnpm format:check  # Check formatting, or run pnpm format to apply it
pnpm build         # Emit the package to dist/
```

Vitest runs in `jsdom`. Test fixtures live in `tests/dx_intl/fixtures/`.
Use `replaceOnce` from `tests/dx_intl/helpers.ts` to modify a fixture for a
test. It fails if the expected text is missing.

The pre-commit hook runs `oxlint --fix` and `oxfmt` on staged files.

In VS Code, install the recommended TypeScript 7 and Oxc extensions.
VS Code's built-in TypeScript support alone can't run the TypeScript 7
native language server configured for this workspace.
