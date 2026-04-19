import { describe, expect, it } from 'vitest';
import { StringInputProcessor } from './stringInputProcessor';

describe('StringInputProcessor', () => {
  it('returns the exact payload', async () => {
    const raw = '4\n(0,0)\n\n';
    await expect(new StringInputProcessor(raw).processInput()).resolves.toBe(raw);
  });
});
