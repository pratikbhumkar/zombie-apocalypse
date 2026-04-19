import { describe, expect, it } from 'vitest';
import { JsonOutputProcessor, PlainTextOutputProcessor } from './outputProcessor';
import type { SimulationResult } from '../simulation/simulationResult';

const SAMPLE_RESULT: Readonly<SimulationResult> = Object.freeze({
  events: Object.freeze([
    { type: 'move', zombieId: 0, position: { x: 1, y: 0 } },
    { type: 'infection', zombieId: 0, position: { x: 1, y: 0 } },
  ]),
  summary: Object.freeze({
    zombies: Object.freeze([
      { id: 0, position: { x: 1, y: 0 } },
      { id: 1, position: { x: 2, y: 0 } },
    ]),
    creatures: Object.freeze([]),
  }),
});

describe('output adapters', () => {
  it('PlainTextOutputProcessor preserves canonical text lines', () => {
    const rendered = new PlainTextOutputProcessor().processOutput(SAMPLE_RESULT);
    expect(rendered).toBe(
      [
        'zombie 0 moved to (1,0)',
        'zombie 0 infected creature at (1,0)',
        `zombies' positions:`,
        '(1,0)(2,0)',
        `creatures' positions:`,
        'none',
      ].join('\n'),
    );
  });

  it('JsonOutputProcessor emits zombiesPositions and creaturesPositions only', () => {
    const rendered = new JsonOutputProcessor().processOutput(SAMPLE_RESULT);
    const parsed = JSON.parse(rendered) as {
      zombiesPositions: Array<{ x: number; y: number }>;
      creaturesPositions: Array<{ x: number; y: number }>;
    };

    expect(parsed.zombiesPositions).toEqual([
      { x: 1, y: 0 },
      { x: 2, y: 0 },
    ]);
    expect(parsed.creaturesPositions).toEqual([]);
  });

  it('PlainTextOutputProcessor renders non-empty creature list on one body line', () => {
    const rendered = new PlainTextOutputProcessor().processOutput({
      ...SAMPLE_RESULT,
      summary: {
        ...SAMPLE_RESULT.summary,
        creatures: [{ x: 2, y: 1 }, { x: 3, y: 3 }],
      },
    });
    expect(rendered).toMatch(/creatures' positions:\n\(2,1\)\(3,3\)$/);
  });
});
