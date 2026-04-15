import { describe, expect, it } from 'vitest';
import { CollectingSimulationLogger } from './logger.js';
import { StringInputSource } from './inputSource.js';
import { runPipeline } from './cli.js';

const PDF_INPUT = ['4', '(3,1)', '(0,1)(1,2)(1,1)', 'RDRU'].join('\n');

/**
 * Golden trace produced by this repo’s simulator (CollectingSimulationLogger + runPipeline).
 * Policy: `getOutput()` joins with `\n` and has **no** trailing newline after the last line.
 */
const PDF_GOLDEN_OUTPUT = [
  'zombie 0 moved to (0,1)',
  'zombie 0 infected creature at (0,1)',
  'zombie 0 moved to (0,2)',
  'zombie 0 moved to (1,2)',
  'zombie 0 infected creature at (1,2)',
  'zombie 0 moved to (1,1)',
  'zombie 0 infected creature at (1,1)',
  'zombie 1 moved to (1,1)',
  'zombie 1 moved to (1,2)',
  'zombie 1 moved to (2,2)',
  'zombie 1 moved to (2,1)',
  'zombie 2 moved to (2,2)',
  'zombie 2 moved to (2,3)',
  'zombie 2 moved to (3,3)',
  'zombie 2 moved to (3,2)',
  'zombie 3 moved to (2,1)',
  'zombie 3 moved to (2,2)',
  'zombie 3 moved to (3,2)',
  'zombie 3 moved to (3,1)',
  `zombies' positions:`,
  '(1,1)(2,1)(3,2)(3,1)',
  `creatures' positions: none`,
].join('\n');

describe('Phase 4.2 — PDF golden', () => {
  it('matches full simulator output for the PDF example', () => {
    const raw = new StringInputSource(PDF_INPUT).readAll();
    const logger = new CollectingSimulationLogger();
    runPipeline(raw, logger);
    expect(logger.getOutput()).toBe(PDF_GOLDEN_OUTPUT);
  });
});
