import type { MoveToken, Pos } from './types.js';
import { pos } from './types.js';

/** Inclusive upper bound for `gridSize` (line 1); avoids accidental huge grids. */
export const MAX_GRID_SIZE = 10_000;

/**
 * Immutable parsed problem input (four logical lines). All positions use {@link pos}.
 *
 * - **`gridSize`:** grid is `gridSize`×`gridSize` (same as problem “N”).
 * - **`creaturePositions`:** left-to-right / file order as on line 3 (may be empty).
 * - **`moves`:** line 4 as individual `MoveToken`s (may be empty).
 */
export interface SimulationInput {
  readonly gridSize: number;
  readonly zombieStart: Readonly<Pos>;
  readonly creaturePositions: readonly Readonly<Pos>[];
  readonly moves: readonly MoveToken[];
}

const MOVE_CHARS = new Set<string>(['R', 'L', 'U', 'D']);

const SINGLE_POSITION = /^\((\d+),(\d+)\)$/;

/** Strips leading/trailing **horizontal** whitespace only — never newlines (empty lines 3–4 must survive). */
function trimHorizontalEdges(text: string): string {
  return text.replace(/^[ \t\f\v\u00a0]+/u, '').replace(/[ \t\f\v\u00a0]+$/u, '');
}

/**
 * Normalizes `\\r\\n` / `\\r` to `\\n`, trims spaces/tabs at file start/end only, splits on `\\n`,
 * then drops only **trailing** empty segments when the file ends with an extra newline after line 4
 * (e.g. `"...RDRU\\n"` → one spurious `''`).
 * Requires **exactly four** logical lines (creature and move lines may be empty strings).
 */
function splitFourLogicalLines(raw: string): readonly [string, string, string, string] {
  const normalized = trimHorizontalEdges(raw).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const parts = normalized.split('\n');
  // A final `\n` after line 4 yields one extra `''` segment — drop only those, never interior
  // empty lines (creature and/or move lines may legitimately be empty strings).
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

/**
 * **Phase 2.1 —** Parses line 1 as a positive decimal integer (no sign, no decimals).
 *
 * @throws {Error} empty line, non-numeric text, zero, or negative values encoded oddly.
 */
function parseGridSizeLine(line: string): number {
  const trimmed = line.trim();
  if (trimmed === '') {
    throw new Error('Invalid grid size (line 1): line is empty');
  }
  if (!/^\d+$/.test(trimmed)) {
    throw new Error(`Invalid grid size (line 1): "${trimmed}" must be digits only (positive integer)`);
  }
  const n = Number(trimmed);
  if (!Number.isSafeInteger(n) || n <= 0) {
    throw new Error(`Invalid grid size (line 1): "${trimmed}" must be a positive integer`);
  }
  return n;
}

function parseZombieStartLine(line: string): Readonly<Pos> {
  const trimmed = line.trim();
  const match = trimmed.match(SINGLE_POSITION);
  if (!match) {
    throw new Error(
      `Invalid zombie start (line 2): expected a single "(x,y)" token, got ${JSON.stringify(trimmed)}`,
    );
  }
  return pos(Number(match[1]), Number(match[2]));
}

/**
 * **Phase 2.2 —** Parses line 3 as zero or more `(x,y)` tokens concatenated with no separators.
 * Trims the line only; interior must match the token grammar exactly.
 */
function parseCreatureLine(line: string): Readonly<Pos>[] {
  const trimmed = line.trim();
  if (trimmed === '') {
    return [];
  }
  const tokenPattern = /\((\d+),(\d+)\)/g;
  const positions: Readonly<Pos>[] = [];
  let reconstructed = '';
  let match: RegExpExecArray | null;
  while ((match = tokenPattern.exec(trimmed)) !== null) {
    reconstructed += match[0];
    positions.push(pos(Number(match[1]), Number(match[2])));
  }
  if (reconstructed !== trimmed) {
    throw new Error(
      `Malformed creature positions (line 3): could not parse entire line ${JSON.stringify(trimmed)}`,
    );
  }
  return positions;
}

/**
 * **Phase 2.3 —** Parses line 4 into `MoveToken`s. The line is **trimmed** as a whole; interior
 * whitespace is **not** allowed (any space is an invalid character).
 */
function parseMovesLine(line: string): MoveToken[] {
  const trimmed = line.trim();
  if (trimmed === '') {
    return [];
  }
  const moves: MoveToken[] = [];
  for (const ch of trimmed) {
    if (!MOVE_CHARS.has(ch)) {
      throw new Error(`Invalid move character (line 4): ${JSON.stringify(ch)}`);
    }
    moves.push(ch as MoveToken);
  }
  return moves;
}

function validateGridSizeBounds(gridSize: number): void {
  if (gridSize > MAX_GRID_SIZE) {
    throw new Error(
      `Invalid grid size (line 1): ${gridSize} exceeds maximum supported ${MAX_GRID_SIZE}`,
    );
  }
}

function validateInBounds(p: Readonly<Pos>, gridSize: number, context: string): void {
  if (p.x < 0 || p.y < 0 || p.x >= gridSize || p.y >= gridSize) {
    throw new Error(
      `${context}: (${p.x},${p.y}) is outside the grid for N=${gridSize} (valid range 0..${gridSize - 1})`,
    );
  }
}

/**
 * **Phase 2.4 —** Duplicate `(x,y)` entries on line 3 are rejected (order-preserving list in
 * {@link SimulationInput.creaturePositions}).
 */
function assertUniqueCreatures(creatures: readonly Readonly<Pos>[]): void {
  const seen = new Set<string>();
  for (const c of creatures) {
    const key = `${c.x},${c.y}`;
    if (seen.has(key)) {
      throw new Error(`Duplicate creature position (line 3): (${c.x},${c.y}) appears more than once`);
    }
    seen.add(key);
  }
}

/** Zombie cannot start on a creature cell (line 2 vs line 3). */
function assertZombieNotOnCreature(zombie: Readonly<Pos>, creatures: readonly Readonly<Pos>[]): void {
  for (const c of creatures) {
    if (c.x === zombie.x && c.y === zombie.y) {
      throw new Error(
        `Invalid layout: zombie start (line 2) at (${zombie.x},${zombie.y}) cannot match a creature position (line 3)`,
      );
    }
  }
}

/**
 * Parses the full four-line problem description into an immutable {@link SimulationInput}.
 *
 * **Errors:** This module throws `Error` with a short message (often including `line N`) for all
 * invalid inputs — callers (CLI) should surface them on stderr later. No `console` usage here.
 *
 * **Policies:** see README — bounds (`0 <= x,y < N`), duplicate creatures, zombie/creature overlap.
 *
 * **Whitespace:** outer **space/tab** trimming on the raw string only; newlines are never stripped
 * before splitting, so an empty third or fourth line is preserved.
 */
export function parseSimulationInput(raw: string): Readonly<SimulationInput> {
  const [line1, line2, line3, line4] = splitFourLogicalLines(raw);
  const gridSize = parseGridSizeLine(line1);
  validateGridSizeBounds(gridSize);
  const zombieStart = parseZombieStartLine(line2);
  const creaturePositions = parseCreatureLine(line3);
  const moves = parseMovesLine(line4);

  validateInBounds(zombieStart, gridSize, 'Zombie start (line 2)');
  for (const [index, creature] of creaturePositions.entries()) {
    validateInBounds(creature, gridSize, `Creature #${index + 1} (line 3)`);
  }

  assertUniqueCreatures(creaturePositions);
  assertZombieNotOnCreature(zombieStart, creaturePositions);

  return Object.freeze({
    gridSize,
    zombieStart,
    creaturePositions: Object.freeze([...creaturePositions]),
    moves: Object.freeze([...moves]),
  });
}
