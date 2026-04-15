import type { Pos } from './types.js';
import { pos } from './types.js';

/**
 * Domain zombie. Positions always come from {@link ZombieFactory.spawn} in simulation code.
 */
export interface Zombie {
  readonly id: number;
  readonly position: Readonly<Pos>;
}

/**
 * **Factory** — the only supported way to construct {@link Zombie} instances (including id `0`).
 * Callers depend on this factory instead of ad-hoc `{ id, position }` literals.
 */
export const ZombieFactory = {
  spawn(id: number, position: Readonly<Pos>): Zombie {
    return Object.freeze({
      id,
      position: pos(position.x, position.y),
    });
  },
} as const;
