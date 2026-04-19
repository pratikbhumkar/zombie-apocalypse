import { describe, expect, it } from 'vitest';
import { pos } from '../simulation/types';
import { parseDraftFromRawText } from './parseDraft';
import { MAX_GRID_SIZE } from './simulationInput';
import { validateSimulationInput } from './validateSimulationInput';

describe('validateSimulationInput', () => {
  it('accepts a valid draft from parseDraftFromRawText', () => {
    const draft = parseDraftFromRawText(['4', '(3,1)', '(0,1)(1,2)(1,1)', 'RDRU'].join('\n'));
    expect(() => validateSimulationInput(draft)).not.toThrow();
  });

  it('rejects grid above MAX_GRID_SIZE after syntax parse', () => {
    const draft = parseDraftFromRawText(['10001', '(0,0)', '', ''].join('\n'));
    expect(() => validateSimulationInput(draft)).toThrow(new RegExp(String(MAX_GRID_SIZE)));
  });

  it('rejects out-of-bounds zombie without re-parsing', () => {
    expect(() =>
      validateSimulationInput({
        gridSize: 2,
        zombieStart: pos(2, 0),
        creaturePositions: [],
        moves: [],
      }),
    ).toThrow(/line 2/i);
  });
});
