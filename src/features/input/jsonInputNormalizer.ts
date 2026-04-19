import { normalizeInput } from './normalizeInput';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function expectFiniteNumber(value: unknown, path: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Invalid JSON problem: "${path}" must be a finite number`);
  }
  return value;
}

function expectPos(value: unknown, path: string): { x: number; y: number } {
  if (!isRecord(value)) {
    throw new Error(`Invalid JSON problem: "${path}" must be an object with x and y`);
  }
  const x = expectFiniteNumber(value.x, `${path}.x`);
  const y = expectFiniteNumber(value.y, `${path}.y`);
  if (!Number.isInteger(x) || !Number.isInteger(y)) {
    throw new Error(`Invalid JSON problem: "${path}.x" and "${path}.y" must be integers`);
  }
  return { x, y };
}

function expectCreatureArray(value: unknown, path: string): { x: number; y: number }[] {
  if (!Array.isArray(value)) {
    throw new Error(`Invalid JSON problem: "${path}" must be an array`);
  }
  return value.map((item, index) => expectPos(item, `${path}[${index}]`));
}

export function normalizeJsonPayload(rawJson: string): string {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Invalid JSON problem: could not parse JSON');
  }
  if (!isRecord(parsed)) {
    throw new Error('Invalid JSON problem: root must be a JSON object');
  }
  if (parsed.gridSize === undefined) {
    throw new Error('Invalid JSON problem: missing "gridSize"');
  }
  const gridSize = expectFiniteNumber(parsed.gridSize, 'gridSize');
  if (!Number.isInteger(gridSize) || gridSize <= 0) {
    throw new Error('Invalid JSON problem: "gridSize" must be a positive integer');
  }
  const zombieStart = expectPos(parsed.zombieStart, 'zombieStart');
  const creaturePositions = expectCreatureArray(parsed.creaturePositions ?? [], 'creaturePositions');
  const movesRaw = parsed.moves;
  if (movesRaw !== undefined && typeof movesRaw !== 'string') {
    throw new Error('Invalid JSON problem: "moves" must be a string');
  }
  return normalizeInput({
    gridSize,
    zombieStart,
    creaturePositions,
    moves: typeof movesRaw === 'string' ? movesRaw : '',
  });
}
