import { readFileSync } from 'node:fs';
import type { InputProcessor } from './inputProcessor';

type StdinReadFn = (fd: number, encoding: BufferEncoding) => string;

/** Reads canonical text from stdin (used for piped/redirected input). */
export class StdinTextInputProcessor implements InputProcessor {
  readonly kind = 'text' as const;
  private readonly readFromStdin: StdinReadFn;

  constructor(readFromStdin: StdinReadFn = readFileSync as StdinReadFn) {
    this.readFromStdin = readFromStdin;
  }

  async processInput(): Promise<string> {
    try {
      return this.readFromStdin(0, 'utf8');
    } catch {
      return '';
    }
  }
}
