import type { OutputSink } from './outputSink';

export class StringOutputSink implements OutputSink {
  readonly kind = 'string' as const;
  private value = '';

  write(output: string): void {
    this.value = output;
  }

  getOutput(): string {
    return this.value;
  }
}
