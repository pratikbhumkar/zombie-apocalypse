import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TextInputProcessor } from './textInputProcessor';

describe('TextInputProcessor', () => {
  it('reads UTF-8 content from file path', async () => {
    const dir = join(tmpdir(), `za-text-${Date.now()}`);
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
});
