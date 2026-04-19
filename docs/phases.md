# Implementation phases

Short log of completed steps and how to re-verify them.

> Note: early phase entries were recorded before the folder refactor and may mention legacy flat `src/*` paths. Current implementation lives under `src/app`, `src/features`, and `src/shared`.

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
- JSDoc documents torus axes: `(0,0)` top-left, `R`/`L` on **x**, **U ⇒ y − 1**, **D ⇒ y + 1** (matches reference example tracing).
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

- Public `parseSimulationInput(raw)` composes syntax (`parseDraftFromRawText` in `parseDraft.ts`) with semantic checks (`validateSimulationInput.ts`), then freezes; `MAX_GRID_SIZE`, in-bounds coordinates, **no duplicate creatures**, **no zombie on creature cell**.
- End-to-end reference fixture + CRLF / trailing newline coverage in tests.
- README documents format, newline/trim policy, bounds, duplicates, overlap.

**Verify:** `npm test`

## Phase 3.0 — `SimulationLogger`

- Added [src/logger.ts](src/logger.ts): `SimulationLogger` port with `writeLine(line)`, `ConsoleSimulationLogger` (`stdout` + newline), `CollectingSimulationLogger` with `getLines()` / `getOutput()`.
- [src/logger.test.ts](src/logger.test.ts) asserts collector ordering.

**Verify:** `npm test`

## Phase 3.1 — `ZombieFactory` + initial `SimulationState` + first move

- [src/zombieFactory.ts](src/zombieFactory.ts): `Zombie` + `ZombieFactory.spawn(id, pos)` (only construction path).
- [src/simulate.ts](src/simulate.ts): `SimulationState`, `createInitialState`, `runOneZombieFullTurn` (dequeue + full move list for one zombie), move logs via `logger.writeLine` + [src/simulationFormat.ts](src/simulationFormat.ts).
- Tests: one zombie, one `R`, expected position + log line.

**Verify:** `npm test`

## Phase 3.2 — Infection

- On creature cell: remove key, infection log, `ZombieFactory.spawn`, map update, append id to queue tail, bump `nextZombieId`.
- Tests: `(0,0)` + creature `(1,0)` + `R` → move + infection lines, queue `[1]`, two zombies in map.

**Verify:** `npm test`

## Phase 3.3 — Full queue + move string per zombie

- `simulate` loop drains FIFO queue; each zombie runs the entire `input.moves` sequence; immutable `Map` / `Set` / queue copies.
- Integration test smaller than reference example: infection then second zombie moves, expected full `getLines()` including summary.

**Verify:** `npm test`

## Phase 3.4 — `simulate` + final summary

- `simulate(input, logger)` returns `void`; final block uses `formatFinalSummaryLines` → three or four lines (`creatures' positions: none` vs header + body).
- Tests cover remaining creatures layout and empty-move summary-only path.

**Verify:** `npm test`

## Phase 4.1a — `InputSource` adapters

- [src/inputSource.ts](src/inputSource.ts): `InputSource.readAll()`, `StdinInputSource` (`readFileSync(0,'utf8')`, empty → `''`), `FileInputSource` (clear `ENOENT` / `EACCES` errors), `StringInputSource`.
- [src/inputSource.test.ts](src/inputSource.test.ts): string + temp file + missing file. **Stdin** adapter not unit-tested (TTY/pipe); covered indirectly via CLI integration / manual `stdin` runs — see README.

**Verify:** `npm test`

## Phase 4.1b — CLI wiring

- [src/app/entrypoint.ts](src/app/entrypoint.ts): thin bootstrap only (`isLaunchedAsCli` guard + `main(argv)` call).
- [src/app/appWiring.ts](src/app/appWiring.ts): `wireCliFromArgv` and sink/processor selection.
- [src/app/pipeline.ts](src/app/pipeline.ts): `renderPipelineOutput(raw, outputProcessor)`.
- [src/app/main.ts](src/app/main.ts): explicit output dispatch (`ConsoleOutputSink` always + optional `FileOutputSink`), parse/simulate error handling, exit code mapping.
- [src/app/appWiring.test.ts](src/app/appWiring.test.ts): `wireCliFromArgv` rules + sink wiring assertions.
- [src/app/pipeline.test.ts](src/app/pipeline.test.ts): `renderPipelineOutput` parse failure and JSON rendering assertions.
- [fixtures/reference-example.txt](fixtures/reference-example.txt) for manual `npm start fixtures/reference-example.txt`.

**Verify:** `npm test`

## Phase 4.2 — End-to-end output test

- [src/integration/endToEnd.test.ts](src/integration/endToEnd.test.ts): `StringInputProcessor` + `renderPipelineOutput(..., new PlainTextOutputProcessor())`; expected trace is asserted as plain-text contract for the reference four-line input.

**Verify:** `npm test`

## Phase 5.1 — README + submission narrative

- Rewrote [README.md](README.md): runbook, input format, architecture (Strategy / Adapter / Logger / Factory / immutability), **SOLID** table, highlight, testing layout + golden pointer, **AI disclosure + prompt history**, private submit note, stretch tooling explicitly **skipped**.
- `.gitignore` extended with `coverage/` and `*.tsbuildinfo`; `generated-with-ai` retained for AI-assisted marker convention.

**Verify:** `npm test` and `npm run build`

## Phase 5.2a — CLI contract (spot-check)

- Confirmed [src/app/entrypoint.ts](src/app/entrypoint.ts): stdout vs stderr split, exit **0** / **1**; README documents **1 MiB** file cap.

**Verify:** `npm test`

## Phase 5.2b — Input limits

- [src/parse.ts](src/parse.ts): existing **`MAX_GRID_SIZE`** cap on `N` (documented in README).
- [src/inputSource.ts](src/inputSource.ts): **`DEFAULT_MAX_INPUT_FILE_BYTES`** (1 MiB) enforced via `statSync` before `readFileSync`; optional `{ maxBytes }` for tests.

**Verify:** `npm test`

## Phase 5.2c — Lockfile + engines

- [package.json](package.json): **`"engines": { "node": ">=20" }`** aligned with README prerequisites.
- **`package-lock.json`** remains committed for reproducible installs.

**Verify:** `npm test`

## Phase 5.2d — Edge tests beyond golden

- [src/inputSource.test.ts](src/inputSource.test.ts): file larger than `maxBytes` rejects with **too large** message.
- [src/cli.test.ts](src/cli.test.ts): **`-V`**, `runPipeline` throws on OOB zombie parse.
- [src/simulate.test.ts](src/simulate.test.ts): **`N=1`** torus wrap (single cell, move `R` stays at `(0,0)`).
- **Stdin** end-to-end remains **manual** (TTY/pipe); see README + Phase 4.1a note.

**Verify:** `npm test`

## Phase 5.2e — Production considerations (README)

- README subsection: limits (`N`, file size), streams, exit codes, Node version, lockfile, **skipped** ESLint/Prettier/CI/audit stretch.

**Verify:** `npm test`

## Phase 5.2 stretch — intentionally skipped

- No ESLint/Prettier scripts, no GitHub Actions workflow, no automated `npm audit` gate—documented in README as out of scope for this take-home.

**Verify:** `npm test`
