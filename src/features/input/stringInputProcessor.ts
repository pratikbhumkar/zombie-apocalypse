import type { InputProcessor } from './inputProcessor';

/** In-memory provider for tests/programmatic callers that already have full text. */
export class StringInputProcessor implements InputProcessor {
  readonly kind = 'string' as const;

  constructor(private readonly raw: string) {}

  async processInput(): Promise<string> {
    return this.raw;
  }
}
