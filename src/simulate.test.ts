import { describe, expect, it } from 'vitest';
import { CollectingSimulationLogger } from './logger.js';
import { parseSimulationInput } from './parse.js';
import { createInitialState, runOneZombieFullTurn, simulate } from './simulate.js';

const fourLines = (a: string, b: string, c: string, d: string): string =>
  `${a}\n${b}\n${c}\n${d}`;

describe('Phase 3.1 — bootstrap + one zombie + first move', () => {
  it('logs a single move and updates zombie 0', () => {
    const input = parseSimulationInput(fourLines('4', '(0,0)', '', 'R'));
    const logger = new CollectingSimulationLogger();
    let state = createInitialState(input);
    state = runOneZombieFullTurn(state, logger);
    expect(logger.getLines()).toEqual(['zombie 0 moved to (1,0)']);
    expect(state.zombies.get(0)).toEqual({ x: 1, y: 0 });
    expect(state.queue).toEqual([]);
  });
});

describe('Phase 3.2 — infection', () => {
  it('removes creature, logs infection, spawns new zombie, appends queue tail', () => {
    const input = parseSimulationInput(fourLines('3', '(0,0)', '(1,0)', 'R'));
    const logger = new CollectingSimulationLogger();
    let state = createInitialState(input);
    state = runOneZombieFullTurn(state, logger);
    expect(logger.getLines()).toEqual([
      'zombie 0 moved to (1,0)',
      'zombie 0 infected creature at (1,0)',
    ]);
    expect(state.queue).toEqual([1]);
    expect(state.zombies.get(0)).toEqual({ x: 1, y: 0 });
    expect(state.zombies.get(1)).toEqual({ x: 1, y: 0 });
    expect(state.creatureKeys.size).toBe(0);
    expect(state.nextZombieId).toBe(2);
  });
});

describe('Phase 3.3 — queue + full move string per zombie', () => {
  it('runs FIFO zombies through the same move list with infection ordering', () => {
    const input = parseSimulationInput(fourLines('3', '(0,0)', '(1,0)', 'R'));
    const logger = new CollectingSimulationLogger();
    simulate(input, logger);
    expect(logger.getLines()).toEqual([
      'zombie 0 moved to (1,0)',
      'zombie 0 infected creature at (1,0)',
      'zombie 1 moved to (2,0)',
      `zombies' positions:`,
      '(1,0)(2,0)',
      `creatures' positions: none`,
    ]);
  });
});

describe('Phase 5.2d — N=1 torus edge', () => {
  it('keeps zombie on cell when grid is 1x1 and move wraps to same coordinate', () => {
    const input = parseSimulationInput(fourLines('1', '(0,0)', '', 'R'));
    const logger = new CollectingSimulationLogger();
    simulate(input, logger);
    expect(logger.getLines()).toEqual([
      'zombie 0 moved to (0,0)',
      `zombies' positions:`,
      '(0,0)',
      `creatures' positions: none`,
    ]);
  });
});

describe('Phase 3.4 — simulate + final summary', () => {
  it('prints summary with remaining creatures on two lines', () => {
    const input = parseSimulationInput(fourLines('3', '(0,0)', '(2,1)', ''));
    const logger = new CollectingSimulationLogger();
    simulate(input, logger);
    expect(logger.getLines()).toEqual([
      `zombies' positions:`,
      '(0,0)',
      `creatures' positions:`,
      '(2,1)',
    ]);
  });

  it('handles empty moves with summary only', () => {
    const input = parseSimulationInput(fourLines('2', '(1,1)', '', ''));
    const logger = new CollectingSimulationLogger();
    simulate(input, logger);
    expect(logger.getLines()).toEqual([
      `zombies' positions:`,
      '(1,1)',
      `creatures' positions: none`,
    ]);
  });
});
