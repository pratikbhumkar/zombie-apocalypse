import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ConsoleSimulationLogger } from './logger.js';
import type { SimulationLogger } from './logger.js';
import { FileInputSource, StdinInputSource, type InputSource } from './inputSource.js';
import { parseSimulationInput } from './parse.js';
import { simulate } from './simulate.js';

export const CLI_HELP_TEXT = `zombie-apocalypse — stdin or file input, simulation on stdout, errors on stderr

Usage:
  npm start                    # read problem from stdin (pipe or type + Ctrl-D)
  npm start path/to/input.txt  # read problem from UTF-8 file
  npm start -- --help          # show this help (npm passes flags after --)

Examples:
  npm start < ./fixture.txt
  cat input.txt | npm start

Exit codes:
  0  success (--help, --version, or simulation completed)
  1  parse error, missing file, unreadable input, or file larger than 1 MiB

Input files are capped at 1 MiB by default (see FileInputSource).
`;

/**
 * Shared path for CLI and tests: parse then simulate with the given logger (spec lines only here).
 */
export function runPipeline(raw: string, logger: SimulationLogger): void {
  const input = parseSimulationInput(raw);
  simulate(input, logger);
}

export type ResolvedCli =
  | { mode: 'help' }
  | { mode: 'version' }
  | { mode: 'run'; source: InputSource };

/**
 * Maps `process.argv`-style args to a help/version/run decision. Does not read I/O except via returned source.
 */
export function resolveCli(argv: string[]): ResolvedCli {
  const args = argv.slice(2);
  if (args[0] === '--help' || args[0] === '-h') {
    return { mode: 'help' };
  }
  if (args[0] === '--version' || args[0] === '-V') {
    return { mode: 'version' };
  }
  if (args.length === 0 || args[0] === '') {
    return { mode: 'run', source: new StdinInputSource() };
  }
  return { mode: 'run', source: new FileInputSource(args[0]!) };
}

function writeErr(message: string): void {
  process.stderr.write(`${message}\n`);
}

function main(): void {
  const resolved = resolveCli(process.argv);
  if (resolved.mode === 'help') {
    process.stdout.write(CLI_HELP_TEXT);
    process.exit(0);
  }
  if (resolved.mode === 'version') {
    process.stdout.write('1.0.0\n');
    process.exit(0);
  }
  let raw: string;
  try {
    raw = resolved.source.readAll();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    writeErr(message);
    process.exit(1);
  }
  try {
    runPipeline(raw, new ConsoleSimulationLogger());
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    writeErr(message);
    process.exit(1);
  }
  process.exit(0);
}

const isLaunchedAsCli = path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1] ?? '');
if (isLaunchedAsCli) {
  main();
}
