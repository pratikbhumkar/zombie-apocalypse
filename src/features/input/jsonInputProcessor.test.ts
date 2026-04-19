import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseSimulationInput } from '../parsing/parse';
import { normalizeJsonPayload } from './jsonInputNormalizer';
import { JsonInputProcessor } from './jsonInputProcessor';

describe('JsonInputProcessor', () => {
  it('normalizes JSON file input into parser-ready text', async () => {
    const dir = join(tmpdir(), `za-json-${Date.now()}`);
    mkdirSync(dir, { recursive: true });
    const filePath = join(dir, 'input.json');
    const json = JSON.stringify({
      gridSize: 4,
      zombieStart: { x: 3, y: 1 },
      creaturePositions: [{ x: 0, y: 1 }, { x: 1, y: 2 }, { x: 1, y: 1 }],
      moves: 'RDRU',
    });
    writeFileSync(filePath, json, 'utf8');
    try {
      const normalizedInput = await new JsonInputProcessor(filePath).processInput();
      const parsed = parseSimulationInput(normalizedInput);
      expect(parsed.gridSize).toBe(4);
      expect(parsed.moves.join('')).toBe('RDRU');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('rejects invalid JSON payload', () => {
    expect(() => normalizeJsonPayload('{bad')).toThrow(/could not parse/i);
  });
});
