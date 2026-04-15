import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { FileInputSource, StringInputSource } from './inputSource.js';

describe('Phase 4.1a — InputSource', () => {
  it('StringInputSource returns the exact payload', () => {
    const raw = '4\n(0,0)\n\n';
    expect(new StringInputSource(raw).readAll()).toBe(raw);
  });

  it('FileInputSource reads UTF-8 from a temp file', () => {
    const dir = join(tmpdir(), `za-test-${Date.now()}`);
    mkdirSync(dir, { recursive: true });
    const filePath = join(dir, 'input.txt');
    const payload = '2\n(0,0)\n\n';
    writeFileSync(filePath, payload, 'utf8');
    try {
      expect(new FileInputSource(filePath).readAll()).toBe(payload);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('FileInputSource throws a clear message on ENOENT', () => {
    const missing = join(tmpdir(), `missing-${Date.now()}.txt`);
    expect(() => new FileInputSource(missing).readAll()).toThrow(/not found/i);
  });

  it('FileInputSource rejects files larger than configured maxBytes', () => {
    const dir = join(tmpdir(), `za-big-${Date.now()}`);
    mkdirSync(dir, { recursive: true });
    const filePath = join(dir, 'big.txt');
    writeFileSync(filePath, 'x'.repeat(40), 'utf8');
    try {
      expect(() => new FileInputSource(filePath, { maxBytes: 20 }).readAll()).toThrow(/too large/i);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
