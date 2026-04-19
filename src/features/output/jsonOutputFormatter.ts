import type { SimulationResult } from '../simulation/simulationResult';

export function renderJsonOutput(result: Readonly<SimulationResult>): string {
  return JSON.stringify(
    {
      zombiesPositions: result.summary.zombies.map((z) => z.position),
      creaturesPositions: result.summary.creatures,
    },
    null,
    2,
  );
}
