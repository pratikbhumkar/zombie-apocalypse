/**
 * Grid position on an N×N torus.
 *
 * **Axes:** `(0, 0)` is the **top-left** cell.
 * - **x** increases to the **right** (`R`), decreases to the **left** (`L`).
 * - **y** increases **downward** (`D`), decreases **upward** (`U`): **U ⇒ y − 1**, **D ⇒ y + 1**.
 */
export interface Pos {
  readonly x: number;
  readonly y: number;
}

/** Single-step move token; torus motion is handled by movement strategies in `movement.ts`. */
export type MoveToken = 'R' | 'L' | 'U' | 'D';

/**
 * Returns a new immutable position. Prefer this over object literals so `Pos` stays consistent.
 */
export function pos(x: number, y: number): Readonly<Pos> {
  return Object.freeze({ x, y });
}
