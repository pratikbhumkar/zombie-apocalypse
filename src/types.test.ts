import { describe, expect, it } from 'vitest';
import { pos } from './types.js';

describe('types (Phase 1.1)', () => {
  it('pos returns a shallow-frozen coordinate snapshot', () => {
    const p = pos(2, 3);
    expect(p).toEqual({ x: 2, y: 3 });
    expect(Object.isFrozen(p)).toBe(true);
  });
});
