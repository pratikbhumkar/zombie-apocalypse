import type { Pos } from './types';
import type { SimulationEvent, SimulationPosition, SimulationResult } from './simulationResult';

function toPosition(pos: Readonly<Pos>): SimulationPosition {
  return { x: pos.x, y: pos.y };
}

export class SimulationCollector {
  private readonly events: SimulationEvent[] = [];

  recordMove(zombieId: number, position: Readonly<Pos>): void {
    this.events.push({
      type: 'move',
      zombieId,
      position: toPosition(position),
    });
  }

  recordInfection(zombieId: number, position: Readonly<Pos>): void {
    this.events.push({
      type: 'infection',
      zombieId,
      position: toPosition(position),
    });
  }

  buildResult(
    zombies: readonly { readonly id: number; readonly position: Readonly<Pos> }[],
    creatures: readonly Readonly<Pos>[],
  ): Readonly<SimulationResult> {
    return Object.freeze({
      events: Object.freeze([...this.events]),
      summary: Object.freeze({
        zombies: Object.freeze(zombies.map((z) => Object.freeze({ id: z.id, position: toPosition(z.position) }))),
        creatures: Object.freeze(creatures.map((c) => Object.freeze(toPosition(c)))),
      }),
    });
  }
}
