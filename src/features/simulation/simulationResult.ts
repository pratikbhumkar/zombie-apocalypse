export interface SimulationPosition {
  readonly x: number;
  readonly y: number;
}

export interface SimulationMoveEvent {
  readonly type: 'move';
  readonly zombieId: number;
  readonly position: SimulationPosition;
}

export interface SimulationInfectionEvent {
  readonly type: 'infection';
  readonly zombieId: number;
  readonly position: SimulationPosition;
}

export type SimulationEvent = SimulationMoveEvent | SimulationInfectionEvent;

export interface SimulationSummary {
  readonly zombies: readonly { readonly id: number; readonly position: SimulationPosition }[];
  readonly creatures: readonly SimulationPosition[];
}

export interface SimulationResult {
  readonly events: readonly SimulationEvent[];
  readonly summary: SimulationSummary;
}
