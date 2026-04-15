import { describe, expect, it } from 'vitest';
import type { MoveToken } from './types.js';
import { parseSimulationInput } from './parse.js';

const fourLines = (a: string, b: string, c: string, d: string): string =>
  `${a}\n${b}\n${c}\n${d}`;

describe('Phase 2.1 — grid size line', () => {
  it('accepts positive integer 4', () => {
    const input = parseSimulationInput(fourLines('4', '(0,0)', '', ''));
    expect(input.gridSize).toBe(4);
  });

  it('rejects empty first line', () => {
    expect(() => parseSimulationInput(fourLines('', '(0,0)', '', ''))).toThrow(/line 1.*empty/i);
  });

  it('rejects non-numeric grid token', () => {
    expect(() => parseSimulationInput(fourLines('nope', '(0,0)', '', ''))).toThrow(/line 1/i);
  });

  it('rejects zero grid size', () => {
    expect(() => parseSimulationInput(fourLines('0', '(0,0)', '', ''))).toThrow(/line 1/i);
  });

  it('rejects negative-looking token (non-digit)', () => {
    expect(() => parseSimulationInput(fourLines('-3', '(0,0)', '', ''))).toThrow(/line 1/i);
  });
});

describe('Phase 2.2 — zombie + creature tokens', () => {
  it('parses a valid zombie line', () => {
    const input = parseSimulationInput(fourLines('4', '(3,1)', '', ''));
    expect(input.zombieStart).toEqual({ x: 3, y: 1 });
  });

  it('parses concatenated creature tokens in order', () => {
    const input = parseSimulationInput(fourLines('4', '(0,0)', '(0,1)(1,2)(1,1)', ''));
    expect(input.creaturePositions.map((p) => ({ x: p.x, y: p.y }))).toEqual([
      { x: 0, y: 1 },
      { x: 1, y: 2 },
      { x: 1, y: 1 },
    ]);
  });

  it('allows an empty creature line', () => {
    const input = parseSimulationInput(fourLines('2', '(0,0)', '', ''));
    expect(input.creaturePositions).toHaveLength(0);
  });

  it('rejects malformed zombie token', () => {
    expect(() => parseSimulationInput(fourLines('4', '(1,)', '', ''))).toThrow(/line 2/i);
  });

  it('rejects malformed creature chain', () => {
    expect(() => parseSimulationInput(fourLines('4', '(0,0)', '(0,1)(1,)', ''))).toThrow(/line 3/i);
  });
});

describe('Phase 2.3 — moves line', () => {
  it('parses RDRU', () => {
    const input = parseSimulationInput(fourLines('4', '(0,0)', '', 'RDRU'));
    expect([...input.moves]).toEqual<MoveToken[]>(['R', 'D', 'R', 'U']);
  });

  it('allows an empty move string', () => {
    const input = parseSimulationInput(fourLines('3', '(0,0)', '', ''));
    expect(input.moves).toHaveLength(0);
  });

  it('rejects unknown move characters', () => {
    expect(() => parseSimulationInput(fourLines('4', '(0,0)', '', 'RDXU'))).toThrow(/line 4/i);
  });

  it('trims outer whitespace on the moves line', () => {
    const input = parseSimulationInput(fourLines('4', '(0,0)', '', '  RL  '));
    expect([...input.moves]).toEqual<MoveToken[]>(['R', 'L']);
  });
});

describe('Phase 2.4 — full validation + PDF example', () => {
  it('rejects coordinates outside the grid', () => {
    expect(() => parseSimulationInput(fourLines('2', '(2,0)', '', ''))).toThrow(/line 2/i);
    expect(() => parseSimulationInput(fourLines('2', '(0,0)', '(2,0)', ''))).toThrow(/line 3/i);
  });

  it('rejects duplicate creature coordinates', () => {
    expect(() =>
      parseSimulationInput(fourLines('3', '(0,0)', '(1,1)(1,1)', '')),
    ).toThrow(/Duplicate creature/i);
  });

  it('rejects zombie starting on a creature cell', () => {
    expect(() =>
      parseSimulationInput(fourLines('3', '(1,1)', '(1,1)', '')),
    ).toThrow(/zombie start.*creature/i);
  });

  it('rejects grid size above supported maximum', () => {
    expect(() => parseSimulationInput(fourLines('10001', '(0,0)', '', ''))).toThrow(/line 1/i);
  });

  it('parses the PDF-style sample into the expected structure', () => {
    const raw = ['4', '(3,1)', '(0,1)(1,2)(1,1)', 'RDRU'].join('\n');
    const input = parseSimulationInput(raw);
    expect(input.gridSize).toBe(4);
    expect(input.zombieStart).toEqual({ x: 3, y: 1 });
    expect(input.creaturePositions.map((p) => [p.x, p.y])).toEqual([
      [0, 1],
      [1, 2],
      [1, 1],
    ]);
    expect([...input.moves].join('')).toBe('RDRU');
  });

  it('normalizes CRLF and tolerates a trailing newline', () => {
    const raw = `4\r\n(0,0)\r\n\r\n\r\n`;
    const input = parseSimulationInput(raw);
    expect(input.gridSize).toBe(4);
    expect(input.creaturePositions).toHaveLength(0);
    expect(input.moves).toHaveLength(0);
  });
});

describe('Phase 2 — structural errors', () => {
  it('throws when fewer than four lines', () => {
    expect(() => parseSimulationInput('1\n(0,0)\n')).toThrow(/4 logical lines/i);
  });
});
