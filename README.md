### The Otohime Parser

The parser will take the `Document` or text (parsing with `DOMParser`) and return an object for each function.

You need polyfill for `DOMParser` if you are not under browser environment.

#### Implemented parser

##### maimai

We do our best to support both the Japanese and International versions of maimai DX NET.
It is currently tested up to maimai DX MAGiCAL.

```js
// Providing text from https://maimaidx-eng.com/maimai-mobile/home/...
import { parsePlayer } from "@otohime-site/parser/dx_intl"
const player = parsePlayer(playerText)

// Providing text from https://maimaidx-eng.com/maimai-mobile/friend/userFriendCode/
const playerWithFriendCode = parsePlayer(friendCodeText, "friend_code")
playerWithFriendCode.friend_code // "1234567890123"

// Providing text from https://maimaidx-eng.com/maimai-mobile/record/musicGenre/search/?genre=99&diff=3...
import { parseScores } from "@otohime-site/parser/dx_intl"
// Played charts only, typed as ChartWithScore[]
const scores = parseScores(scoresText)
// Also include unplayed charts, typed as ChartEntry[]
const allScores = parseScores(scoresText, { includeUnplayed: true })
```

All functions and result types are exported from `@otohime-site/parser/dx_intl`:

```ts
import type {
  Player,
  ChartEntry,
  ChartWithScore,
} from "@otohime-site/parser/dx_intl"
```

Played score entries include `dx_score` and `max_dx_score`. `dx_score` can be 0
for charts that were only played before maimai DX.

The original `PlayerParseResult*` and `ScoresParseEntry*` type names remain
available as aliases for existing consumers.

#### Naming conventions

Use camelCase for local variables, functions, and parser options, PascalCase
for types and interfaces, and UPPER_SNAKE_CASE for module constants.

Keep parsed data properties in snake_case to match the Otohime GraphQL schema
and PostgreSQL columns. For example, the local variable `dxScore` becomes
`dx_score` in the result so the bookmarklet can pass it directly to Hasura.
Game identifiers such as `dx_intl` also follow the shared Otohime naming convention.

#### Development

Requires Node 26 and pnpm (the version is pinned in `packageManager`).

```sh
pnpm install
pnpm test          # vitest, including type tests
pnpm typecheck     # tsc (TypeScript 7)
pnpm lint          # oxlint, type-aware through tsrs
pnpm format        # oxfmt; `pnpm format:check` to check only
pnpm build         # emits dist/ from tsconfig.build.json
```

`tsconfig.json` type-checks `src`, `tests` and `vitest.config.ts` without
emitting; `tsconfig.build.json` builds `src` only. A pre-commit hook runs
`oxlint --fix` and `oxfmt` on staged files.

In VS Code, install the recommended TypeScript 7 (`TypeScriptTeam.native-preview`)
and Oxc (`oxc.oxc-vscode`) extensions; the built-in TypeScript support does not
work with TypeScript 7.
