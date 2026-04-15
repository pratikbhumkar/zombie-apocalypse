import type { Pos } from './types.js';
import { pos } from './types.js';

/** Single `(x,y)` token for logs and summaries (no spaces inside). */
export function formatPosToken(p: Readonly<Pos>): string {
  return `(${p.x},${p.y})`;
}

export function formatMoveLogLine(zombieId: number, position: Readonly<Pos>): string {
  return `zombie ${zombieId} moved to ${formatPosToken(position)}`;
}

export function formatInfectionLogLine(zombieId: number, position: Readonly<Pos>): string {
  return `zombie ${zombieId} infected creature at ${formatPosToken(position)}`;
}

export function posToKey(p: Readonly<Pos>): string {
  return `${p.x},${p.y}`;
}

export function keyToPos(key: string): Readonly<Pos> {
  const [xRaw, yRaw] = key.split(',');
  const x = Number(xRaw);
  const y = Number(yRaw);
  return pos(x, y);
}

function sortedZombieIds(zombies: ReadonlyMap<number, Readonly<Pos>>): number[] {
  return [...zombies.keys()].sort((a, b) => a - b);
}

function sortedCreatureKeys(keys: ReadonlySet<string>): string[] {
  return [...keys].sort((a, b) => {
    const [ax, ay] = a.split(',').map(Number);
    const [bx, by] = b.split(',').map(Number);
    if (ax !== bx) {
      return ax - bx;
    }
    return ay - by;
  });
}

/**
 * Final summary block (PDF-style): header line, concatenated zombie pairs sorted by id,
 * then either `creatures' positions: none` or header + creature pairs (sorted by cell).
 */
export function formatFinalSummaryLines(
  zombies: ReadonlyMap<number, Readonly<Pos>>,
  creatureKeys: ReadonlySet<string>,
): readonly string[] {
  const lines: string[] = [];
  lines.push(`zombies' positions:`);
  const zombieBody = sortedZombieIds(zombies)
    .map((id) => formatPosToken(zombies.get(id)!))
    .join('');
  lines.push(zombieBody);
  if (creatureKeys.size === 0) {
    lines.push(`creatures' positions: none`);
  } else {
    lines.push(`creatures' positions:`);
    const creatureBody = sortedCreatureKeys(creatureKeys)
      .map((key) => formatPosToken(keyToPos(key)))
      .join('');
    lines.push(creatureBody);
  }
  return lines;
}
