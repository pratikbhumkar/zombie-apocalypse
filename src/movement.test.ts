import { describe, expect, it } from 'vitest';
import { applyMove } from './movement.js';
import { pos } from './types.js';

describe('movement (Phase 1.2)', () => {
  const n = 4;

  it('wraps left from western edge', () => {
    expect(applyMove(pos(0, 2), 'L', n)).toEqual(pos(3, 2));
  });

  it('wraps down from southern edge', () => {
    expect(applyMove(pos(1, 3), 'D', n)).toEqual(pos(1, 0));
  });

  it('does not mutate the source position', () => {
    const from = pos(0, 1);
    const snapshot = { ...from };
    applyMove(from, 'L', n);
    expect(from).toEqual(snapshot);
  });

  it('throws on invalid move token', () => {
    expect(() => applyMove(pos(0, 0), 'X', n)).toThrow(/Invalid move token/);
  });
});
