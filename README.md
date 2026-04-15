# zombie-apocalypse

Small TypeScript CLI that will simulate zombies on a wrapping grid with tests and phased documentation. This repository is being built step-by-step; Phase 0 only scaffolds tooling, a CLI stub, and a first Vitest import of production code.

**Prerequisites:** Node.js 20+ (scaffold verified with Node 20).

**Commands:**

- `npm install` — install dependencies
- `npm test` — run Vitest once (`vitest run`, deterministic for CI)
- `npm run build` — compile `src/` to `dist/` with TypeScript
- `npm start` — run the CLI entry via `tsx` (stub message until later phases)

Implementation progress and verification commands live in [docs/phases.md](docs/phases.md).
