import type { MoveToken, Pos } from '../simulation/types';
import { pos } from '../simulation/types';
import type { SimulationInput } from './simulationInput';

const MOVE_CHARS = new Set<string>(['R', 'L', 'U', 'D']);
const ONE_COORD = /^\((\d+),(\d+)\)$/;
const COORD_G = /\((\d+),(\d+)\)/g;

/** Strips leading/trailing horizontal whitespace only (never newlines). */
function trimHorizontalEdges(text: string): string {
  return text.replace(/^[ \t\f\v\u00a0]+/u, '').replace(/[ \t\f\v\u00a0]+$/u, '');
}

/**
 * Normalizes newlines, trims file edges, splits on `\n`, drops only a trailing extra empty
 * segment after line 4. Requires exactly four logical lines.
 */
export function splitFourLogicalLines(raw: string): readonly [string, string, string, string] {
  const normalized = trimHorizontalEdges(raw).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const parts = normalized.split('\n');
  while (parts.length > 4 && parts[parts.length - 1] === '') {
    parts.pop();
  }
  if (parts.length !== 4) {
    throw new Error(
      `Expected exactly 4 logical lines (grid size, zombie, creatures, moves); found ${parts.length} after normalizing newlines`,
    );
  }
  return parts as [string, string, string, string];
}

function parseGridSizeLine(line: string): number {
  const t = line.trim();
  if (t === '') {
    throw new Error('Invalid grid size (line 1): line is empty');
  }
  if (!/^\d+$/.test(t)) {
    throw new Error(`Invalid grid size (line 1): "${t}" must be digits only (positive integer)`);
  }
  const n = Number(t);
  if (!Number.isSafeInteger(n) || n <= 0) {
    throw new Error(`Invalid grid size (line 1): "${t}" must be a positive integer`);
  }
  return n;
}

function parseZombieLine(line: string): Readonly<Pos> {
  const t = line.trim();
  const m = t.match(ONE_COORD);
  if (!m) {
    throw new Error(
      `Invalid zombie start (line 2): expected a single "(x,y)" token, got ${JSON.stringify(t)}`,
    );
  }
  return pos(Number(m[1]), Number(m[2]));
}

function parseCreatureLine(line: string): Readonly<Pos>[] {
  const t = line.trim();
  if (t === '') {
    return [];
  }
  COORD_G.lastIndex = 0;
  const matches = [...t.matchAll(COORD_G)];
  const rebuilt = matches.map((m) => m[0]).join('');
  if (rebuilt !== t) {
    throw new Error(`Malformed creature positions (line 3): could not parse entire line ${JSON.stringify(t)}`);
  }
  return matches.map((m) => pos(Number(m[1]), Number(m[2])));
}

function parseMovesLine(line: string): MoveToken[] {
  const t = line.trim();
  if (t === '') {
    return [];
  }
  const out: MoveToken[] = [];
  for (const ch of t) {
    if (!MOVE_CHARS.has(ch)) {
      throw new Error(`Invalid move character (line 4): ${JSON.stringify(ch)}`);
    }
    out.push(ch as MoveToken);
  }
  return out;
}

/**
 * Reads four logical lines into a {@link SimulationInput} shape without semantic checks
 * (grid cap, in-bounds coordinates, duplicate creatures, zombie/creature overlap).
 */
export function parseDraftFromRawText(raw: string): SimulationInput {
  const [l1, l2, l3, l4] = splitFourLogicalLines(raw);
  return {
    gridSize: parseGridSizeLine(l1),
    zombieStart: parseZombieLine(l2),
    creaturePositions: parseCreatureLine(l3),
    moves: parseMovesLine(l4),
  };
}
