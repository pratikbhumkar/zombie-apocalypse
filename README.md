# zombie-apocalypse

Small TypeScript CLI that will simulate zombies on a wrapping grid with tests and phased documentation. This repository is being built step-by-step; Phase 0 only scaffolds tooling, a CLI stub, and a first Vitest import of production code.

**Prerequisites:** Node.js 20+ (scaffold verified with Node 20).

**Commands:**

- `npm install` — install dependencies
- `npm test` — run Vitest once (`vitest run`, deterministic for CI)
- `npm run build` — compile `src/` to `dist/` with TypeScript
- `npm start` — run the CLI via `tsx` ([src/cli.ts](src/cli.ts)): stdin **or** optional file path argument

Implementation progress and verification commands live in [docs/phases.md](docs/phases.md).

## Input format (parsing)

The program expects **four logical lines** (see `parseSimulationInput` in [src/parse.ts](src/parse.ts)):

1. **Grid size** `N` — positive decimal integer (`1 ≤ N ≤ 10_000`; constant `MAX_GRID_SIZE` in [src/parse.ts](src/parse.ts)).
2. **Zombie start** — exactly one `(x,y)` token.
3. **Creatures** — zero or more `(x,y)` tokens concatenated with no separators (line may be empty).
4. **Moves** — characters `R`, `L`, `U`, `D` only (may be empty). The moves line is **trimmed** of leading/trailing spaces/tabs; interior whitespace is invalid.

**Newlines:** `\r\n` / `\r` are normalized to `\n`. Only **horizontal** whitespace is trimmed at the very start/end of the file so empty creature/move lines are not lost. A single trailing newline after line 4 is ignored.

**Validation:** Every coordinate must satisfy `0 ≤ x < N` and `0 ≤ y < N`. **Duplicate creature positions** on line 3 are rejected. The **zombie cannot start on a creature cell** (same coordinates as any creature).

## Simulation (core)

Running a scenario is **`simulate(input, logger)`** in [src/simulate.ts](src/simulate.ts): immutable **`SimulationState`**, torus steps via **`applyMove`**, FIFO zombie queue, infections enqueue new ids at the tail. All spec-formatted lines go through **`SimulationLogger.writeLine`** ([src/logger.ts](src/logger.ts)); tests use **`CollectingSimulationLogger`**. **`ZombieFactory.spawn`** in [src/zombieFactory.ts](src/zombieFactory.ts) is the only way to create **`Zombie`** instances (including id `0`). Line text is built in [src/simulationFormat.ts](src/simulationFormat.ts) so templates are not duplicated in the runner.

## CLI & input (`InputSource`)

Raw problem text is read through the **`InputSource`** adapter ([src/inputSource.ts](src/inputSource.ts)): **`StdinInputSource`** (default), **`FileInputSource`** (`argv[2]` path), or **`StringInputSource`** (tests / golden). The CLI runs **`runPipeline`**: `parseSimulationInput` → **`simulate(..., new ConsoleSimulationLogger())`**. Move / infection / summary lines never use ad-hoc `console.log` in the CLI—only the logger writes to **stdout**.

**How to run**

- **Stdin:** `npm start < fixtures/pdf-example.txt` or `cat input.txt | npm start`
- **File:** `npm start fixtures/pdf-example.txt` (or `npm start -- ./input.txt` if npm would otherwise swallow flags)
- **Help:** `npm start -- --help` or `node --import tsx src/cli.ts -h` → usage on **stdout**, exit **0**

**Streams & exit codes**

- **stdout:** simulation output (and `--help` / `--version` text)
- **stderr:** parse errors, missing file (`ENOENT` / `EACCES`), and other failures
- **0** — success (simulation finished, or help/version)
- **1** — user/input error (bad parse, I/O error reading the file)

The PDF-shaped golden output is asserted in [src/golden.test.ts](src/golden.test.ts) using **`StringInputSource`** + **`CollectingSimulationLogger`** (no subprocess).
