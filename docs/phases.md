# Implementation phases

Short log of completed steps and how to re-verify them.

## Phase 0.1 — Repo sanity

- Confirmed workspace root: `/Users/pratikbhumkar/Projects/zombie-apocalypse`.
- `.git` already present; did **not** run `git init` again.

**Verify:** `git status`

## Phase 0.2 — package.json

- Added `package.json` with `name`, `version`, `private`, `license`, `type: module`, and scripts: `test`, `build`, `start`.
- `engines.node` set to `>=20` for a clear local/CI baseline.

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
