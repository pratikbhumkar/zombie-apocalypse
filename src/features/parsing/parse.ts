import type { SimulationInput } from './simulationInput';
export { MAX_GRID_SIZE, type SimulationInput } from './simulationInput';
export { parseDraftFromRawText, splitFourLogicalLines } from './parseDraft';
export { validateSimulationInput } from './validateSimulationInput';

import { parseDraftFromRawText } from './parseDraft';
import { validateSimulationInput } from './validateSimulationInput';

/** Parses and validates the full four-line problem description. */
export function parseSimulationInput(raw: string): Readonly<SimulationInput> {
  const draft = parseDraftFromRawText(raw);
  validateSimulationInput(draft);
  return Object.freeze({
    gridSize: draft.gridSize,
    zombieStart: draft.zombieStart,
    creaturePositions: Object.freeze([...draft.creaturePositions]),
    moves: Object.freeze([...draft.moves]),
  });
}
