import { applyMove } from './movement';
import type { SimulationInput } from '../parsing/parse';
import type { SimulationLogger } from '../../shared/logger';
import type { MoveToken, Pos } from './types';
import { SimulationCollector } from './simulationCollector';
import type { SimulationResult } from './simulationResult';
import {
  formatFinalSummaryLines,
  formatInfectionLogLine,
  formatMoveLogLine,
  keyToPos,
  posToKey,
} from './simulationFormat';
import { ZombieFactory } from './zombieFactory';

/**
 * Immutable simulation snapshot. Queue is FIFO of zombie ids yet to run the **full** move string.
 */
interface SimulationState {
  readonly gridSize: number;
  readonly moves: readonly MoveToken[];
  readonly zombies: ReadonlyMap<number, Readonly<Pos>>;
  readonly creatureKeys: ReadonlySet<string>;
  readonly queue: readonly number[];
  readonly nextZombieId: number;
}

interface SimulationObserver {
  onMove?(zombieId: number, position: Readonly<Pos>): void;
  onInfection?(zombieId: number, position: Readonly<Pos>): void;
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

/** Runs one dequeue + full move string for the zombie at the front of the queue. */
export function runOneZombieFullTurn(
  state: Readonly<SimulationState>,
  logger: SimulationLogger,
  observer?: SimulationObserver,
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
    observer?.onMove?.(zombieId, newPos);

    const key = posToKey(newPos);
    if (creatures.has(key)) {
      logger.writeLine(formatInfectionLogLine(zombieId, newPos));
      observer?.onInfection?.(zombieId, newPos);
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

/** Runs the full scenario and emits summary lines through logger. */
export function simulate(input: Readonly<SimulationInput>, logger: SimulationLogger): void {
  let state = createInitialState(input);
  while (state.queue.length > 0) {
    state = runOneZombieFullTurn(state, logger);
  }
  for (const line of formatFinalSummaryLines(state.zombies, state.creatureKeys)) {
    logger.writeLine(line);
  }
}

function sortedZombies(
  zombies: ReadonlyMap<number, Readonly<Pos>>,
): readonly { readonly id: number; readonly position: Readonly<Pos> }[] {
  return [...zombies.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([id, position]) => ({ id, position }));
}

function sortedCreatures(creatureKeys: ReadonlySet<string>): readonly Readonly<Pos>[] {
  return [...creatureKeys]
    .sort((a, b) => {
      const [ax, ay] = a.split(',').map(Number);
      const [bx, by] = b.split(',').map(Number);
      if (ax !== bx) {
        return ax - bx;
      }
      return ay - by;
    })
    .map((key) => keyToPos(key));
}

/**
 * Runs the full scenario and returns typed events + summary for output adapters.
 * This path is free from presentation-string parsing.
 */
export function simulateToResult(
  input: Readonly<SimulationInput>,
  logger?: SimulationLogger,
): Readonly<SimulationResult> {
  const collector = new SimulationCollector();
  const runtimeLogger: SimulationLogger = logger ?? { writeLine: () => undefined };
  let state = createInitialState(input);
  while (state.queue.length > 0) {
    state = runOneZombieFullTurn(state, runtimeLogger, {
      onMove: (zombieId, position) => collector.recordMove(zombieId, position),
      onInfection: (zombieId, position) => collector.recordInfection(zombieId, position),
    });
  }
  for (const line of formatFinalSummaryLines(state.zombies, state.creatureKeys)) {
    runtimeLogger.writeLine(line);
  }
  return collector.buildResult(sortedZombies(state.zombies), sortedCreatures(state.creatureKeys));
}
