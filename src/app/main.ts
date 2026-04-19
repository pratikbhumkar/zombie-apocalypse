import { ConsoleSimulationLogger, type SimulationLogger } from '../shared/logger';
import { buildPipelineOutput } from './pipeline';
import { wireCliFromArgv } from './appWiring';

function writeErr(message: string): void {
  process.stderr.write(`${message}\n`);
}

function createRuntimeLogger(kind: 'plain' | 'json'): SimulationLogger {
  if (kind === 'json') {
    return new ConsoleSimulationLogger((line) => {
      process.stderr.write(`${line}\n`);
    });
  }
  return new ConsoleSimulationLogger((line) => {
    process.stdout.write(`${line}\n`);
  });
}

/** Main CLI flow. Returns process exit code (0 success, 1 user/input error). */
export async function main(argv: string[] = process.argv): Promise<number> {
  let wired;
  try {
    wired = wireCliFromArgv(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    writeErr(message);
    return 1;
  }

  let raw: string;
  try {
    raw = await wired.processor.processInput();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    writeErr(message);
    return 1;
  }

  try {
    const pipelineOutput = buildPipelineOutput(
      raw,
      wired.outputProcessor,
      createRuntimeLogger(wired.outputProcessor.kind),
    );
    if (wired.outputProcessor.kind === 'json') {
      await wired.outputSink.write(pipelineOutput.rendered);
    }
    if (wired.outputFileSink !== undefined) {
      await wired.outputFileSink.write(pipelineOutput.rendered);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    writeErr(message);
    return 1;
  }

  return 0;
}
