import type { SimulationResult } from '../simulation/simulationResult';
import { renderJsonOutput } from './jsonOutputFormatter';
import { renderPlainTextOutput } from './plainTextOutputFormatter';

export interface OutputProcessor {
  readonly kind: 'plain' | 'json';
  processOutput(result: Readonly<SimulationResult>): string;
}

/** Default human-readable text output preserving the current line format. */
export class PlainTextOutputProcessor implements OutputProcessor {
  readonly kind = 'plain' as const;

  processOutput(result: Readonly<SimulationResult>): string {
    return renderPlainTextOutput(result);
  }
}

/** Structured JSON output: final positions only (`zombiesPositions`, `creaturesPositions`). */
export class JsonOutputProcessor implements OutputProcessor {
  readonly kind = 'json' as const;

  processOutput(result: Readonly<SimulationResult>): string {
    return renderJsonOutput(result);
  }
}
