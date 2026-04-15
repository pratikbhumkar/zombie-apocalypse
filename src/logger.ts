/**
 * **Output port** for spec-formatted simulation lines. Callers depend on this interface, not `console` or streams.
 */
export interface SimulationLogger {
  writeLine(line: string): void;
}

/** Writes each line to **stdout** with a trailing newline (pipe-friendly). */
export class ConsoleSimulationLogger implements SimulationLogger {
  writeLine(line: string): void {
    process.stdout.write(`${line}\n`);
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
