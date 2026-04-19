import { MAX_GRID_SIZE, type SimulationInput } from './simulationInput';

function assertInBounds(x: number, y: number, n: number, context: string): void {
  if (x < 0 || y < 0 || x >= n || y >= n) {
    throw new Error(
      `${context}: (${x},${y}) is outside the grid for N=${n} (valid range 0..${n - 1})`,
    );
  }
}

/** Throws if the draft violates problem rules (bounds, uniqueness, layout). */
export function validateSimulationInput(input: Readonly<SimulationInput>): void {
  const { gridSize: n, zombieStart: z, creaturePositions: creatures } = input;

  if (n > MAX_GRID_SIZE) {
    throw new Error(`Invalid grid size (line 1): ${n} exceeds maximum supported ${MAX_GRID_SIZE}`);
  }

  assertInBounds(z.x, z.y, n, 'Zombie start (line 2)');

  const seen = new Set<string>();
  for (let i = 0; i < creatures.length; i += 1) {
    const c = creatures[i]!;
    assertInBounds(c.x, c.y, n, `Creature #${i + 1} (line 3)`);
    const key = `${c.x},${c.y}`;
    if (seen.has(key)) {
      throw new Error(`Duplicate creature position (line 3): (${c.x},${c.y}) appears more than once`);
    }
    seen.add(key);
    if (c.x === z.x && c.y === z.y) {
      throw new Error(
        `Invalid layout: zombie start (line 2) at (${z.x},${z.y}) cannot match a creature position (line 3)`,
      );
    }
  }
}
