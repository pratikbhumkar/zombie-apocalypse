import type { OutputSink } from './outputSink';

type OutputWriter = (output: string) => void;

export class ConsoleOutputSink implements OutputSink {
  readonly kind = 'console' as const;
  private readonly writer: OutputWriter;

  constructor(write?: OutputWriter) {
    this.writer =
      write ??
      ((output: string) => {
        process.stdout.write(`${output}\n`);
      });
  }

  write(output: string): void {
    this.writer(output);
  }
}
