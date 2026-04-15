# Implementation phases

Short log of completed steps and how to re-verify them.

## Phase 0.1 — Repo sanity

- Confirmed workspace root: `/Users/pratikbhumkar/Projects/zombie-apocalypse`.
- `.git` already present; did **not** run `git init` again.

**Verify:** `git status`

## Phase 0.2 — package.json

- Added `package.json` with `name`, `version`, `private`, `license`, `type: module`, and scripts: `test`, `build`, `start`.

**Verify:** `npm install` (after lockfile exists, `npm ci` is valid in clean CI)

## Phase 0.3 — tsconfig.json

- Added strict `tsconfig.json`: `target` ES2022, `module` / `moduleResolution` NodeNext (matches `"type": "module"`), `rootDir` `src`, `outDir` `dist`, `esModuleInterop`, test files excluded from emit so `npm run build` only ships app code.

**Verify:** `npm run build`

## Phase 0.4 — Dependencies, Vitest, first test, CLI stub

- DevDependencies: `typescript`, `vitest`, `@types/node`, `tsx`.
- `src/sanity.ts` exports `projectName`; `src/sanity.test.ts` asserts it (imports production code).
- `src/cli.ts` stub: prints not-implemented message; `--version` / `-V` prints `1.0.0` and exits 0.
- `vitest.config.ts` limits tests to `src/**/*.test.ts`.
- `.gitignore` and README stub added; `.gitignore` includes `generated-with-ai` (AI-assisted marker).

**Verify:** `npm test` (must exit 0, all green)

## Phase 1.1 — Immutable `Pos` + `MoveToken`

- Added [src/types.ts](src/types.ts): `Pos` (`readonly` axes), `MoveToken` union, `pos()` factory returning `Object.freeze` snapshots.
- JSDoc documents torus axes: `(0,0)` top-left, `R`/`L` on **x**, **U ⇒ y − 1**, **D ⇒ y + 1** (matches PDF-style tracing).
- Added [src/types.test.ts](src/types.test.ts): asserts `pos()` values and shallow freeze (small gate before strategy tests).

**Verify:** `npm test`

## Phase 1.2 — MovementStrategy registry + `applyMove`

- Added [src/movement.ts](src/movement.ts): private `wrap()` (torus math only here), four **Strategy** const objects, frozen `MOVEMENT_STRATEGIES` `Record<MoveToken, MovementStrategy>`, `applyMove(from, token, gridSize)` with runtime token validation (**throws** `Invalid move token` on bad `token` — no `MoveStrategyFactory`).
- Added [src/movement.test.ts](src/movement.test.ts): `N=4` wrap for `L` at `x=0` and `D` at `y=3`, immutability of `from` after `applyMove`, invalid token throws.

**Verify:** `npm test`

## Phase 2.1 — Parse grid size `N` (line 1)

- Added [src/parse.ts](src/parse.ts) `parseGridSizeLine`: digits-only positive integer; throws on empty, non-numeric, zero, non-safe integers.
- Tests in [src/parse.test.ts](src/parse.test.ts) exercise line 1 via full four-line `parseSimulationInput` payloads.

**Verify:** `npm test`

## Phase 2.2 — Zombie + creature `(x,y)` tokens (lines 2–3)

- `parseZombieStartLine` — single `^\((\d+),(\d+)\)$` after trim.
- `parseCreatureLine` — repeated tokens; full line must match concatenated tokens (malformed / partial rejects).
- Tests cover valid zombie, creature chain order, empty creature line, bad zombie/creature lines.

**Verify:** `npm test`

## Phase 2.3 — Moves line (line 4)

- `parseMovesLine` — trims the line; empty → no moves; any non-`R|L|U|D` character throws with line 4 context.

**Verify:** `npm test`

## Phase 2.4 — `parseSimulationInput` + bounds / duplicates / overlap

- Public `parseSimulationInput(raw)` composes 2.1–2.3, then validates `N` cap (`MAX_GRID_SIZE`), in-bounds coordinates, **no duplicate creatures**, **no zombie on creature cell**.
- End-to-end PDF-style fixture + CRLF / trailing newline coverage in tests.
- README documents format, newline/trim policy, bounds, duplicates, overlap.

**Verify:** `npm test`
