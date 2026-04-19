import { describe, expect, it } from 'vitest';
import { PlainTextOutputProcessor } from '../features/output/outputProcessor';
import { StringInputProcessor } from '../features/input/index';
import { renderPipelineOutput } from '../app/pipeline';

const EXAMPLE_INPUT = ['4', '(3,1)', '(0,1)(1,2)(1,1)', 'RDRU'].join('\n');

/** End-to-end plain-text output for the reference example input. */
const END_TO_END_OUTPUT = [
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
  `creatures' positions:`,
  'none',
].join('\n');

describe('Phase 4.2 - end-to-end output', () => {
  it('matches full plain-text output for the example input', async () => {
    const raw = await new StringInputProcessor(EXAMPLE_INPUT).processInput();
    const output = renderPipelineOutput(raw, new PlainTextOutputProcessor());
    expect(output).toBe(END_TO_END_OUTPUT);
  });
});
