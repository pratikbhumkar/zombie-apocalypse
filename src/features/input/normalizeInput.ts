interface NormalizeInputFields {
  readonly gridSize: number;
  readonly zombieStart: { readonly x: number; readonly y: number };
  readonly creaturePositions: readonly { readonly x: number; readonly y: number }[];
  readonly moves: string;
}

/** Normalizes structured input into the parser's four-line text document. */
export function normalizeInput(fields: NormalizeInputFields): string {
  const line1 = String(fields.gridSize);
  const line2 = `(${fields.zombieStart.x},${fields.zombieStart.y})`;
  const line3 = fields.creaturePositions.map((p) => `(${p.x},${p.y})`).join('');
  const line4 = fields.moves;
  return [line1, line2, line3, line4].join('\n');
}
