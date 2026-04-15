import type { MoveToken, Pos } from './types.js';
import { pos } from './types.js';

/**
 * Wraps a single axis to `[0, gridSize)` on the torus. Used only by movement strategies in this module.
 */
function wrap(value: number, gridSize: number): number {
  const n = gridSize;
  return ((value % n) + n) % n;
}

/**
 * **Strategy** for one move direction on the torus. Callers depend on this interface, not raw delta math.
 */
export interface MovementStrategy {
  next(from: Readonly<Pos>, gridSize: number): Readonly<Pos>;
}

const moveRightStrategy: MovementStrategy = {
  next(from, gridSize) {
    return pos(wrap(from.x + 1, gridSize), from.y);
  },
};

const moveLeftStrategy: MovementStrategy = {
  next(from, gridSize) {
    return pos(wrap(from.x - 1, gridSize), from.y);
  },
};

const moveUpStrategy: MovementStrategy = {
  next(from, gridSize) {
    return pos(from.x, wrap(from.y - 1, gridSize));
  },
};

const moveDownStrategy: MovementStrategy = {
  next(from, gridSize) {
    return pos(from.x, wrap(from.y + 1, gridSize));
  },
};

/** Registry keyed by move token (not a separate move factory). */
export const MOVEMENT_STRATEGIES: Readonly<Record<MoveToken, MovementStrategy>> = Object.freeze({
  R: moveRightStrategy,
  L: moveLeftStrategy,
  U: moveUpStrategy,
  D: moveDownStrategy,
});

const isMoveToken = (token: string): token is MoveToken =>
  token === 'R' || token === 'L' || token === 'U' || token === 'D';

/**
 * Applies one move on an `gridSize`×`gridSize` torus using the strategy registry.
 *
 * @throws {Error} when `token` is not one of `R` / `L` / `U` / `D`.
 */
export function applyMove(
  from: Readonly<Pos>,
  token: string,
  gridSize: number,
): Readonly<Pos> {
  if (!isMoveToken(token)) {
    throw new Error(`Invalid move token: ${JSON.stringify(token)}`);
  }
  return MOVEMENT_STRATEGIES[token].next(from, gridSize);
}
