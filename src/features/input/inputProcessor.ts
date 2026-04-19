/**
 * Extensible input contract: every processor must return normalized input text that
 * `parseSimulationInput` can parse without format-specific branching in core logic.
 */
export interface InputProcessor {
  readonly kind: 'json' | 'text' | 'string' | 'interactive';
  processInput(): Promise<string>;
}
