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
