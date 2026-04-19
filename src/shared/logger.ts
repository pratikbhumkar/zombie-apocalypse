/**
 * **Output port** for spec-formatted simulation lines. Callers depend on this interface, not `console` or streams.
 */
export interface SimulationLogger {
  writeLine(line: string): void;
}

/** Writes each line using the provided writer (stdout by default). */
export class ConsoleSimulationLogger implements SimulationLogger {
  private readonly write: SimulationLogger['writeLine'];

  constructor(write?: SimulationLogger['writeLine']) {
    this.write =
      write ??
      ((line: string) => {
        process.stdout.write(`${line}\n`);
      });
  }

  writeLine(line: string): void {
    this.write(line);
  }
}

/** Collects lines in memory for tests and golden scenarios. */
export class CollectingSimulationLogger implements SimulationLogger {
  private readonly lines: string[] = [];

  writeLine(line: string): void {
    this.lines.push(line);
  }

  getLines(): readonly string[] {
    return [...this.lines];
  }

  getOutput(): string {
    return this.lines.join('\n');
  }
}
