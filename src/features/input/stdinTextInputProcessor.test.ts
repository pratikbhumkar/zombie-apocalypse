import { describe, expect, it } from 'vitest';
import { StdinTextInputProcessor } from './stdinTextInputProcessor';

describe('StdinTextInputProcessor', () => {
  it('returns stdin content when read succeeds', async () => {
    const readFromStdin = () => '4\n(0,0)\n\n';
    await expect(new StdinTextInputProcessor(readFromStdin).processInput()).resolves.toBe('4\n(0,0)\n\n');
  });

  it('returns empty string when stdin read fails', async () => {
    const readFromStdin = () => {
      throw new Error('stdin unavailable');
    };
    await expect(new StdinTextInputProcessor(readFromStdin).processInput()).resolves.toBe('');
  });
});
