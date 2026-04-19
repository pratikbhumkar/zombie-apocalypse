import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FileOutputSink, resolveSiblingAutoOutputPath } from './fileOutputSink';

describe('FileOutputSink', () => {
  it('writes output to provided path', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'za-file-sink-'));
    const out = path.join(dir, 'out.txt');
    new FileOutputSink(out).write('payload');
    expect(fs.readFileSync(out, 'utf8')).toBe('payload');
  });

  it('resolves sibling output names from output kind', () => {
    const base = '/tmp/example/input.json';
    expect(resolveSiblingAutoOutputPath(base, 'json')).toBe('/tmp/example/output.json');
    expect(resolveSiblingAutoOutputPath(base, 'plain')).toBe('/tmp/example/output.txt');
  });
});
