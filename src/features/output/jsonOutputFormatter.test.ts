import { describe, expect, it } from 'vitest';
import type { SimulationResult } from '../simulation/simulationResult';
import { renderJsonOutput } from './jsonOutputFormatter';

describe('renderJsonOutput', () => {
  it('returns pretty-printed JSON with zombiesPositions and creaturesPositions', () => {
    const result: Readonly<SimulationResult> = {
      events: [{ type: 'move', zombieId: 0, position: { x: 1, y: 0 } }],
      summary: {
        zombies: [{ id: 0, position: { x: 1, y: 0 } }],
        creatures: [],
      },
    };

    const output = renderJsonOutput(result);
    const parsed = JSON.parse(output) as {
      zombiesPositions: { x: number; y: number }[];
      creaturesPositions: { x: number; y: number }[];
    };

    expect(parsed.zombiesPositions).toEqual([{ x: 1, y: 0 }]);
    expect(parsed.creaturesPositions).toEqual([]);
    expect(output).toContain('\n  "zombiesPositions": [');
  });

  it('includes non-empty creaturesPositions', () => {
    const result: Readonly<SimulationResult> = {
      events: [],
      summary: {
        zombies: [{ id: 0, position: { x: 0, y: 0 } }],
        creatures: [{ x: 2, y: 1 }, { x: 3, y: 3 }],
      },
    };

    const parsed = JSON.parse(renderJsonOutput(result)) as {
      zombiesPositions: unknown[];
      creaturesPositions: { x: number; y: number }[];
    };
    expect(parsed.creaturesPositions).toEqual([
      { x: 2, y: 1 },
      { x: 3, y: 3 },
    ]);
  });
});
