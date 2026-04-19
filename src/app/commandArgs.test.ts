import { describe, expect, it } from 'vitest';
import { parseRunArgs } from './commandArgs';

describe('command args parsing', () => {
  it('returns empty sourcePath when no args are provided', () => {
    expect(parseRunArgs([])).toEqual({ sourcePath: undefined });
  });

  it('parses a single positional input path', () => {
    expect(parseRunArgs(['./input.txt'])).toEqual({ sourcePath: './input.txt' });
  });

  it('throws on unknown flags', () => {
    expect(() => parseRunArgs(['--help'])).toThrow(/unknown flag/i);
  });

  it('throws when more than one positional input path is provided', () => {
    expect(() => parseRunArgs(['./a.txt', './b.txt'])).toThrow(/at most one input path/i);
  });
});
