# Zombie Apocalypse (CLI)

**One line:** A **Node.js 20+** TypeScript CLI that reads a four-line problem description (stdin or file), simulates zombies on an **N×N toroidal grid** with a **FIFO infection queue**, and prints move / infection / summary lines to **stdout**—errors to **stderr**.

---

## Prerequisites

- **Node.js 20 or newer** (see `engines` in [package.json](package.json)).
- npm 9+ recommended.

---

## Install, test, and build

```bash
npm install
npm test
npm run build
```

- **`npm test`** runs **Vitest** once (`vitest run`)—used as the gate after every phase (see [docs/phases.md](docs/phases.md)).
- **`npm run build`** emits JavaScript to `dist/` for a compiled entrypoint.

---

## Run the CLI

The entry is **`npm start`** → `node --import tsx src/cli.ts` ([src/cli.ts](src/cli.ts)).

**Stdin (default):**

```bash
npm start < fixtures/pdf-example.txt
cat fixtures/pdf-example.txt | npm start
```

**File path (first argument):**

```bash
npm start fixtures/pdf-example.txt
node --import tsx src/cli.ts fixtures/pdf-example.txt
```

**Help / version (stdout, exit 0):**

```bash
npm start -- --help
npm start -- --version
node --import tsx src/cli.ts -h
```

**Streams**

- **stdout:** simulation output (and `--help` / `--version` text).
- **stderr:** parse failures, missing/unreadable files, oversized file, and other user-facing errors.

**Exit codes**

| Code | Meaning |
| ---: | --- |
| **0** | Success: help, version, or simulation completed. |
| **1** | User/input error: bad parse, I/O error, file larger than **1 MiB** (see Production considerations). |

Spec lines (moves, infections, summary) are **only** emitted through **`ConsoleSimulationLogger`** → stdout—**no** ad-hoc `console.log` for those lines in the CLI.

---

## Input format (four lines)

Parsed by **`parseSimulationInput`** in [src/parse.ts](src/parse.ts):

1. **Grid size `N`** — positive integer, **`1 ≤ N ≤ MAX_GRID_SIZE`** (10_000).
2. **Zombie start** — exactly one `(x,y)` token.
3. **Creatures** — zero or more `(x,y)` tokens concatenated with **no** separators (line may be empty).
4. **Moves** — only **`R`**, **`L`**, **`U`**, **`D`**; may be empty. The moves line is trimmed; interior spaces are invalid.

**Newlines:** `\r\n` / `\r` normalized to `\n`. Leading/trailing **horizontal** whitespace on the file is stripped **without** eating blank logical lines. A single trailing newline after line 4 is ignored.

**Validation**

- **`0 ≤ x, y < N`** for zombie and every creature.
- **Duplicate creature** coordinates on line 3 are rejected.
- **Zombie start** cannot match a creature cell.

---

## Architecture & design

### Strategy — movement on the torus

[movement.ts](src/movement.ts) defines **`MovementStrategy`**, four direction implementations, and a frozen **`MOVEMENT_STRATEGIES`** `Record<MoveToken, MovementStrategy>`. **`applyMove`** selects a strategy by token—**no** separate move factory.

### Adapter — input channels

[inputSource.ts](src/inputSource.ts) defines **`InputSource.readAll()`**. **`StdinInputSource`**, **`FileInputSource`**, and **`StringInputSource`** (tests / golden) swap how raw text is obtained without changing parse/simulate signatures.

### SimulationLogger — output port

[logger.ts](src/logger.ts): **`SimulationLogger.writeLine`**. **`ConsoleSimulationLogger`** writes to **stdout**; **`CollectingSimulationLogger`** buffers lines for tests (e.g. [golden.test.ts](src/golden.test.ts)).

### Factory — zombies only

[zombieFactory.ts](src/zombieFactory.ts): **`ZombieFactory.spawn(id, pos)`** is the **only** supported way to construct **`Zombie`** instances, including id **`0`** at bootstrap.

### Immutability

[simulate.ts](src/simulate.ts): **`SimulationState`** transitions return **new** maps / sets / queues; **`runOneZombieFullTurn`** does not mutate a state object held by callers.

### SOLID (where to look)

| Letter | How it shows up here |
| --- | --- |
| **S** | **S**ingle-purpose modules: `parse.ts` (parse only), `simulate.ts` (run only), `movement.ts` (geometry only), `inputSource.ts` (read bytes only), `logger.ts` (emit lines only), `cli.ts` (argv + wiring only). |
| **O** | **O**pen for extension: new move token → new `MovementStrategy` + registry entry; new input channel → new `InputSource` without changing `simulate`. |
| **L** | **L**iskov: `Stdin` / `File` / `String` sources are interchangeable behind `InputSource`; console vs collecting loggers behind `SimulationLogger`. |
| **I** | **I**nterface segregation: small `InputSource` and `SimulationLogger` ports instead of one “god” I/O interface. |
| **D** | **D**ependency inversion: simulation depends on **`SimulationLogger`**, not `console`; CLI depends on **`InputSource`**, not inline `readFileSync` at the top level. |

---

## Highlight

The combination of **immutable `SimulationState`**, a **narrow logger port**, and a **PDF-shaped golden test** ([golden.test.ts](src/golden.test.ts)) gives a clear story: the same **`runPipeline`** path powers the CLI and tests, output stays deterministic, and refactors have to keep the contract honest.

---

## Testing

- Tests live as **`*.test.ts`** next to the code under **`src/`** (Vitest `include`: `src/**/*.test.ts`).
- Each phase in [docs/phases.md](docs/phases.md) ends with **`Verify: npm test`** (and **`npm run build`** where noted).
- **Golden:** [src/golden.test.ts](src/golden.test.ts) — full PDF four-line input via **`StringInputSource`** + **`CollectingSimulationLogger`** + **`runPipeline`**; expected string is the **actual** trace produced by this codebase (no subprocess).

---

## AI use & prompt history

This submission was developed with **Cursor + AI assistance** for scaffolding, refactors, test wiring, and README wording. Logic and structure follow the phased prompts below.

**Main prompts (chronological)**

- Phase 0 — Scaffold: `package.json`, strict `tsconfig`, Vitest, `tsx`, stub CLI, first real test, `docs/phases.md`.
- Phase 1 — Toroidal movement: immutable `Pos`, `MoveToken`, `MovementStrategy` registry, `applyMove`, tests.
- Phase 2 — Parse: incremental `parseSimulationInput`, bounds, duplicates, zombie/creature overlap, `parse.test.ts`.
- Phase 3 — `SimulationLogger`, `ZombieFactory`, immutable `SimulationState`, `simulate`, integration tests.
- Phase 4 — `InputSource` adapters, CLI (`runPipeline`, help/version/exit codes), PDF golden test.
- Phase 5 — Submission README, production bar (`engines`, file size cap, edge tests), `docs/phases.md` wrap-up.

The workspace rule **`.gitignore` includes `generated-with-ai`** to mark AI-assisted work when that convention is used.

---

## Repo / submission

Treat as a **private** take-home: submit as a **private repository** or **zip**—**do not** publish this package to a public npm registry.

---

## Production considerations

- **Node:** `>=20` in `package.json` `engines`; CI/local should match.
- **Limits:** **`MAX_GRID_SIZE`** (10_000) on `N`; **`FileInputSource`** rejects files **> 1 MiB** by default ([inputSource.ts](src/inputSource.ts)).
- **Streams / exit codes:** documented above; errors never masquerade as simulation lines on stdout.
- **Lockfile:** `package-lock.json` is committed for reproducible installs (`npm ci` in CI).
- **Next steps (not done):** optional **`--json`** summary flag; stricter path sandboxing; **`npm audit`** / Dependabot; **ESLint + Prettier** + a tiny **GitHub Actions** workflow (`npm ci && npm test && npm run lint`)—**intentionally skipped here** to keep scope small; add when shipping beyond a take-home.

---

## Stretch tooling (skipped)

For interview scope, **ESLint**, **Prettier `format:check`**, **`npm audit` automation**, and **CI YAML** were **not** added. Revisit if the repo becomes a long-lived product.
