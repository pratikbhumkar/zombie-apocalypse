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

The entry is **`npm start`** → `node --import tsx src/app/entrypoint.ts` ([src/app/entrypoint.ts](src/app/entrypoint.ts)).

**Interactive (default when run in a terminal with no args):**

```bash
npm start
```

**Text via stdin pipe/redirection (non-TTY):**

```bash
npm start < fixtures/reference-example.txt
cat fixtures/reference-example.txt | npm start
```

**File path (first argument):**

```bash
npm start fixtures/reference-example.txt
node --import tsx src/app/entrypoint.ts fixtures/reference-example.txt
```

**JSON file path (first argument ends with `.json`):**

```bash
npm start input.json
```

When the first argument is a **file path**, the CLI also writes a sibling **`output.txt`** (text input) or **`output.json`** (`.json` input) next to that file, containing the same payload as stdout.

**Streams**

- **stdout:** simulation output (plain text or JSON, depending on input).
- **stderr:** parse failures, missing/unreadable files, oversized file, unknown flags, and other user-facing errors.

**Exit codes**

| Code | Meaning |
| ---: | --- |
| **0** | Success: simulation completed. |
| **1** | User/input error: bad parse, I/O error, file larger than **1 MiB** (see Production considerations). |

Plain-text spec lines (moves, infections, summary) go to **stdout** via output sink adapters—**no** ad-hoc `console.log` for those lines.

---

## Input format (four lines)

Parsed by **`parseSimulationInput`** in [src/features/parsing/parse.ts](src/features/parsing/parse.ts) (syntax in [`parseDraft.ts`](src/features/parsing/parseDraft.ts), rules in [`validateSimulationInput.ts`](src/features/parsing/validateSimulationInput.ts)):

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

[movement.ts](src/features/simulation/movement.ts) defines **`MovementStrategy`**, four direction implementations, and a frozen **`MOVEMENT_STRATEGIES`** `Record<MoveToken, MovementStrategy>`. **`applyMove`** selects a strategy by token—**no** separate move factory.

### Adapter — input channels

[inputProcessor.ts](src/features/input/inputProcessor.ts) defines **`InputProcessor.processInput()`**. Concrete processors (`TextInputProcessor`, `StdinTextInputProcessor`, `StringInputProcessor`, `JsonInputProcessor`, and `InteractiveInputProcessor`) live in focused files under `src/features/input` and normalize to the same parser-ready four-line text before calling `parseSimulationInput`.

Use [src/features/input/index.ts](src/features/input/index.ts) as the grouped import surface for input adapters.

### Adapter — output format + sinks

[outputProcessor.ts](src/features/output/outputProcessor.ts) defines format adapters (`PlainTextOutputProcessor`, `JsonOutputProcessor`) that render a `SimulationResult` string. Output destinations are sink adapters under `src/features/output`: `ConsoleOutputSink`, `FileOutputSink`, and `StringOutputSink`.

### SimulationLogger — output port

[shared/logger.ts](src/shared/logger.ts): **`SimulationLogger.writeLine`**. **`ConsoleSimulationLogger`** writes to **stdout**; **`CollectingSimulationLogger`** buffers lines for focused simulation tests.

### Factory — zombies only

[zombieFactory.ts](src/features/simulation/zombieFactory.ts): **`ZombieFactory.spawn(id, pos)`** is the **only** supported way to construct **`Zombie`** instances, including id **`0`** at bootstrap.

### Immutability

[simulate.ts](src/features/simulation/simulate.ts): **`SimulationState`** transitions return **new** maps / sets / queues; **`runOneZombieFullTurn`** does not mutate a state object held by callers.

### Folder layout (bulletproof-inspired for CLI)

- **`src/app`**: application entrypoints/wiring (`entrypoint.ts`, `main.ts`, `commandArgs.ts`, `appWiring.ts`)
- **`src/features/input`**: input processors + normalization surface
- **`src/features/parsing`**: parser feature surface
- **`src/features/simulation`**: simulation feature surface
- **`src/shared`**: cross-cutting shared modules (logger)

### SOLID (where to look)

| Letter | How it shows up here |
| --- | --- |
| **S** | **S**ingle-purpose modules: `features/parsing/parseDraft.ts` (four-line syntax), `features/parsing/validateSimulationInput.ts` (bounds / duplicates / layout), `features/parsing/parse.ts` (compose + freeze), `features/simulation/simulate.ts` (run only), `features/simulation/movement.ts` (geometry only), `features/input/inputProcessor.ts` (input normalization only), `features/output/outputProcessor.ts` (formatting only), `features/output/*OutputSink.ts` (destinations only), `app/commandArgs.ts` (argv parsing), `app/appWiring.ts` (wiring), `app/main.ts` (orchestration), `app/entrypoint.ts` (bootstrap). |
| **O** | **O**pen for extension: new move token → new `MovementStrategy` + registry entry; new input channel → new `InputProcessor` without changing `parse`/`simulate`. |
| **L** | **L**iskov: `Text` / `String` / `JSON` / `Interactive` processors are interchangeable behind `InputProcessor`; console vs collecting loggers behind `SimulationLogger`. |
| **I** | **I**nterface segregation: small `InputProcessor` and `SimulationLogger` ports instead of one “god” I/O interface. |
| **D** | **D**ependency inversion: simulation depends on **`SimulationLogger`**, not `console`; CLI depends on **`InputProcessor`** and **output format/sink interfaces**, not inline source-specific code. |

---

## Highlight

The combination of **immutable `SimulationState`**, a **narrow logger port**, and a focused end-to-end test ([endToEnd.test.ts](src/integration/endToEnd.test.ts)) keeps the contract explicit: parser + simulator + plain-text formatter produce deterministic output for the same input.

---

## Testing

- Tests live as **`*.test.ts`** next to the code under **`src/`** (Vitest `include`: `src/**/*.test.ts`).
- Each phase in [docs/phases.md](docs/phases.md) ends with **`Verify: npm test`** (and **`npm run build`** where noted).
- **End-to-end:** [src/integration/endToEnd.test.ts](src/integration/endToEnd.test.ts) — full example four-line input via **`StringInputProcessor`** + **`renderPipelineOutput(..., new PlainTextOutputProcessor())`**; expected string is asserted as a black-box plain-text contract.
- Input adapter tests are explicit per processor:
  - [src/features/input/stringInputProcessor.test.ts](src/features/input/stringInputProcessor.test.ts)
  - [src/features/input/textInputProcessor.test.ts](src/features/input/textInputProcessor.test.ts)
  - [src/features/input/jsonInputProcessor.test.ts](src/features/input/jsonInputProcessor.test.ts)
  - [src/features/input/stdinTextInputProcessor.test.ts](src/features/input/stdinTextInputProcessor.test.ts)
  - [src/features/input/interactiveInputProcessor.test.ts](src/features/input/interactiveInputProcessor.test.ts)

---

## AI use & prompt history

This submission was developed with **Cursor + AI assistance** for scaffolding, refactors, test wiring, and README wording. Logic and structure follow the phased prompts below.

**Main prompts (chronological)**

- Phase 0 — Scaffold: `package.json`, strict `tsconfig`, Vitest, `tsx`, stub CLI, first real test, `docs/phases.md`.
- Phase 1 — Toroidal movement: immutable `Pos`, `MoveToken`, `MovementStrategy` registry, `applyMove`, tests.
- Phase 2 — Parse: incremental `parseSimulationInput`, bounds, duplicates, zombie/creature overlap, `parse.test.ts`.
- Phase 3 — `SimulationLogger`, `ZombieFactory`, immutable `SimulationState`, `simulate`, integration tests.
- Phase 4 — input adapters, CLI split (`appWiring`, `pipeline`, `main`, bootstrap `entrypoint`), end-to-end output test.
- Phase 5 — Submission README, production bar (`engines`, file size cap, edge tests), `docs/phases.md` wrap-up.

The workspace rule **`.gitignore` includes `generated-with-ai`** to mark AI-assisted work when that convention is used.

---

## Repo / submission

Treat as a **private** take-home: submit as a **private repository** or **zip**—**do not** publish this package to a public npm registry.

---

## Production considerations

- **Node:** `>=20` in `package.json` `engines`; CI/local should match.
- **Limits:** **`MAX_GRID_SIZE`** (10_000) on `N`; **`TextInputProcessor`** / **`JsonInputProcessor`** reject files **> 1 MiB** by default ([inputProcessor.ts](src/features/input/inputProcessor.ts), [jsonInputProcessor.ts](src/features/input/jsonInputProcessor.ts)).
- **Streams / exit codes:** documented above; errors never masquerade as simulation lines on stdout.
- **Lockfile:** `package-lock.json` is committed for reproducible installs (`npm ci` in CI).
- **Next steps (not done):** optional **`--json`** summary flag; stricter path sandboxing; **`npm audit`** / Dependabot; **ESLint + Prettier** + a tiny **GitHub Actions** workflow (`npm ci && npm test && npm run lint`)—**intentionally skipped here** to keep scope small; add when shipping beyond a take-home.

---

## Stretch tooling (skipped)

For interview scope, **ESLint**, **Prettier `format:check`**, **`npm audit` automation**, and **CI YAML** were **not** added. Revisit if the repo becomes a long-lived product.
