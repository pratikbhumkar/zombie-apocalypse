import { describe, expect, it } from 'vitest';
import { normalizeInput } from './normalizeInput';

describe('normalizeInput', () => {
  it('builds canonical four-line document for typical payload', () => {
    const normalized = normalizeInput({
      gridSize: 4,
      zombieStart: { x: 3, y: 1 },
      creaturePositions: [{ x: 0, y: 1 }, { x: 1, y: 2 }, { x: 1, y: 1 }],
      moves: 'RDRU',
    });
    expect(normalized).toBe(['4', '(3,1)', '(0,1)(1,2)(1,1)', 'RDRU'].join('\n'));
  });

  it('supports empty creatures and empty moves while keeping four lines', () => {
    const normalized = normalizeInput({
      gridSize: 2,
      zombieStart: { x: 0, y: 0 },
      creaturePositions: [],
      moves: '',
    });
    expect(normalized).toBe(['2', '(0,0)', '', ''].join('\n'));
  });
});
