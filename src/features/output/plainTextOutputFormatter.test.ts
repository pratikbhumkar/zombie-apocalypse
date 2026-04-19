import { describe, expect, it } from 'vitest';
import type { SimulationResult } from '../simulation/simulationResult';
import { renderPlainTextOutput } from './plainTextOutputFormatter';

describe('renderPlainTextOutput', () => {
  it('renders summary-only output when there are no events', () => {
    const result: Readonly<SimulationResult> = {
      events: [],
      summary: {
        zombies: [{ id: 0, position: { x: 0, y: 0 } }],
        creatures: [],
      },
    };

    expect(renderPlainTextOutput(result)).toBe(
      [`zombies' positions:`, '(0,0)', `creatures' positions:`, 'none'].join('\n'),
    );
  });

  it('renders move/infection events followed by creatures line', () => {
    const result: Readonly<SimulationResult> = {
      events: [
        { type: 'move', zombieId: 0, position: { x: 1, y: 0 } },
        { type: 'infection', zombieId: 0, position: { x: 1, y: 0 } },
      ],
      summary: {
        zombies: [
          { id: 0, position: { x: 1, y: 0 } },
          { id: 1, position: { x: 1, y: 0 } },
        ],
        creatures: [{ x: 2, y: 2 }],
      },
    };

    expect(renderPlainTextOutput(result)).toBe(
      [
        'zombie 0 moved to (1,0)',
        'zombie 0 infected creature at (1,0)',
        `zombies' positions:`,
        '(1,0)(1,0)',
        `creatures' positions:`,
        '(2,2)',
      ].join('\n'),
    );
  });
});
