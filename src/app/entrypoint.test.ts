import { describe, expect, it } from 'vitest';
import { pathToFileURL } from 'node:url';
import { isLaunchedAsCli } from './entrypoint';

describe('entrypoint launch detection', () => {
  it('returns true when argv[1] matches module path', () => {
    const modulePath = '/tmp/src/app/entrypoint.ts';
    const moduleUrl = pathToFileURL(modulePath).href;

    expect(isLaunchedAsCli(moduleUrl, ['node', modulePath])).toBe(true);
  });

  it('returns false when argv[1] does not match module path', () => {
    const moduleUrl = pathToFileURL('/tmp/src/app/entrypoint.ts').href;

    expect(isLaunchedAsCli(moduleUrl, ['node', '/tmp/src/app/other.ts'])).toBe(false);
  });
});
