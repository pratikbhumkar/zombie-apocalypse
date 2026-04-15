import { applyMove } from './movement.js';
import type { SimulationInput } from './parse.js';
import type { SimulationLogger } from './logger.js';
import type { MoveToken, Pos } from './types.js';
import { formatFinalSummaryLines, formatInfectionLogLine, formatMoveLogLine, posToKey } from './simulationFormat.js';
import { ZombieFactory } from './zombieFactory.js';

/**
 * Immutable simulation snapshot. Queue is FIFO of zombie ids yet to run the **full** move string.
 */
export interface SimulationState {
  readonly gridSize: number;
  readonly moves: readonly MoveToken[];
  readonly zombies: ReadonlyMap<number, Readonly<Pos>>;
  readonly creatureKeys: ReadonlySet<string>;
  readonly queue: readonly number[];
  readonly nextZombieId: number;
}

function freezeState(state: SimulationState): SimulationState {
  return Object.freeze({
    gridSize: state.gridSize,
    moves: state.moves,
    zombies: new Map(state.zombies),
    creatureKeys: new Set(state.creatureKeys),
    queue: [...state.queue],
    nextZombieId: state.nextZombieId,
  });
}

export function createInitialState(input: Readonly<SimulationInput>): SimulationState {
  const creatureKeys = new Set<string>();
  for (const c of input.creaturePositions) {
    creatureKeys.add(posToKey(c));
  }
  const starter = ZombieFactory.spawn(0, input.zombieStart);
  const zombies = new Map<number, Readonly<Pos>>([[0, starter.position]]);
  return freezeState({
    gridSize: input.gridSize,
    moves: input.moves,
    zombies,
    creatureKeys,
    queue: Object.freeze([0]) as readonly number[],
    nextZombieId: 1,
  });
}

function setZombiePosition(
  zombies: ReadonlyMap<number, Readonly<Pos>>,
  id: number,
  position: Readonly<Pos>,
): ReadonlyMap<number, Readonly<Pos>> {
  const next = new Map(zombies);
  next.set(id, position);
  return next;
}

function removeCreature(creatures: ReadonlySet<string>, key: string): ReadonlySet<string> {
  const next = new Set(creatures);
  next.delete(key);
  return next;
}

/**
 * Runs one dequeue + full move string for the zombie at the front of the queue. Infections append
 * new ids to the **tail** of the working queue in order.
 */
export function runOneZombieFullTurn(
  state: Readonly<SimulationState>,
  logger: SimulationLogger,
): SimulationState {
  const [zombieId, ...rest] = state.queue;
  let queue: number[] = [...rest];
  let zombies: ReadonlyMap<number, Readonly<Pos>> = state.zombies;
  let creatures: ReadonlySet<string> = state.creatureKeys;
  let nextZombieId = state.nextZombieId;

  for (const token of state.moves) {
    const from = zombies.get(zombieId);
    if (from === undefined) {
      throw new Error(`Simulation invariant violated: missing zombie ${zombieId}`);
    }
    const newPos = applyMove(from, token, state.gridSize);
    zombies = setZombiePosition(zombies, zombieId, newPos);
    logger.writeLine(formatMoveLogLine(zombieId, newPos));

    const key = posToKey(newPos);
    if (creatures.has(key)) {
      logger.writeLine(formatInfectionLogLine(zombieId, newPos));
      creatures = removeCreature(creatures, key);
      const spawned = ZombieFactory.spawn(nextZombieId, newPos);
      zombies = setZombiePosition(zombies, nextZombieId, spawned.position);
      queue = [...queue, nextZombieId];
      nextZombieId += 1;
    }
  }

  return freezeState({
    gridSize: state.gridSize,
    moves: state.moves,
    zombies,
    creatureKeys: creatures,
    queue,
    nextZombieId,
  });
}

/**
 * Runs the full scenario: each zombie processes **every** move in `input.moves` in order; FIFO queue;
 * logs moves and infections through `logger`; ends with the zombies/creatures summary block.
 *
 * Spec-formatted lines go **only** through `logger.writeLine` — no `console.log` here.
 */
export function simulate(input: Readonly<SimulationInput>, logger: SimulationLogger): void {
  let state = createInitialState(input);
  while (state.queue.length > 0) {
    state = runOneZombieFullTurn(state, logger);
  }
  for (const line of formatFinalSummaryLines(state.zombies, state.creatureKeys)) {
    logger.writeLine(line);
  }
}
