import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { StringInputProcessor } from './stringInputProcessor';
import { TextInputProcessor } from './textInputProcessor';
import { JsonInputProcessor } from './jsonInputProcessor';
import { normalizeJsonPayload } from './jsonInputNormalizer';
import { parseSimulationInput } from '../parsing/parse';

describe('InputProcessor — text/json/string', () => {
  it('StringInputProcessor returns the exact payload', async () => {
    const raw = '4\n(0,0)\n\n';
    await expect(new StringInputProcessor(raw).processInput()).resolves.toBe(raw);
  });

  it('TextInputProcessor reads UTF-8 from a temp file', async () => {
    const dir = join(tmpdir(), `za-test-${Date.now()}`);
    mkdirSync(dir, { recursive: true });
    const filePath = join(dir, 'input.txt');
    const payload = '2\n(0,0)\n\n';
    writeFileSync(filePath, payload, 'utf8');
    try {
      await expect(new TextInputProcessor(filePath).processInput()).resolves.toBe(payload);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('TextInputProcessor throws a clear message on ENOENT', async () => {
    const missing = join(tmpdir(), `missing-${Date.now()}.txt`);
    await expect(new TextInputProcessor(missing).processInput()).rejects.toThrow(/not found/i);
  });

  it('TextInputProcessor rejects files larger than configured maxBytes', async () => {
    const dir = join(tmpdir(), `za-big-${Date.now()}`);
    mkdirSync(dir, { recursive: true });
    const filePath = join(dir, 'big.txt');
    writeFileSync(filePath, 'x'.repeat(40), 'utf8');
    try {
      await expect(new TextInputProcessor(filePath, { maxBytes: 20 }).processInput()).rejects.toThrow(
        /too large/i,
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('JsonInputProcessor normalizes json payload to parser text', async () => {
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

  it('normalizeJsonPayload rejects invalid json', () => {
    expect(() => normalizeJsonPayload('{bad')).toThrow(/could not parse/i);
  });
});
