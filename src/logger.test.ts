import { describe, expect, it } from 'vitest';
import { CollectingSimulationLogger } from './logger.js';

describe('Phase 3.0 — SimulationLogger', () => {
  it('CollectingSimulationLogger records writeLine calls in order', () => {
    const logger = new CollectingSimulationLogger();
    logger.writeLine('alpha');
    logger.writeLine('beta');
    expect(logger.getLines()).toEqual(['alpha', 'beta']);
    expect(logger.getOutput()).toBe('alpha\nbeta');
  });
});
