import type { MoveToken, Pos } from '../simulation/types';

/** Inclusive upper bound for `gridSize` (line 1); avoids accidental huge grids. */
export const MAX_GRID_SIZE = 10_000;

/**
 * Immutable parsed problem input (four logical lines). All positions use {@link Pos}.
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
