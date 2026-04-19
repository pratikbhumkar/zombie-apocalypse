import type { OutputProcessor } from '../features/output/outputProcessor';
import { parseSimulationInput } from '../features/parsing/parse';
import { simulateToResult } from '../features/simulation/simulate';
import type { SimulationResult } from '../features/simulation/simulationResult';
import type { SimulationLogger } from '../shared/logger';

export interface PipelineOutput {
  readonly result: Readonly<SimulationResult>;
  readonly rendered: string;
}

export function buildPipelineOutput(
  raw: string,
  outputProcessor: OutputProcessor,
  logger?: SimulationLogger,
): PipelineOutput {
  const input = parseSimulationInput(raw);
  const result = simulateToResult(input, logger);
  return {
    result,
    rendered: outputProcessor.processOutput(result),
  };
}

export function renderPipelineOutput(raw: string, outputProcessor: OutputProcessor): string {
  return buildPipelineOutput(raw, outputProcessor).rendered;
}
