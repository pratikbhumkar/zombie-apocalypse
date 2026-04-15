import { describe, expect, it } from 'vitest';
import { projectName } from './sanity.js';

describe('sanity', () => {
  it('exports project name', () => {
    expect(projectName()).toBe('zombie-apocalypse');
  });
});
