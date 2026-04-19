import {
  type InputProcessor,
  InteractiveInputProcessor,
  JsonInputProcessor,
  StdinTextInputProcessor,
  TextInputProcessor,
} from '../features/input/index';
import type { OutputProcessor } from '../features/output/outputProcessor';
import { JsonOutputProcessor, PlainTextOutputProcessor } from '../features/output/outputProcessor';
import type { OutputSink } from '../features/output/outputSink';
import { ConsoleOutputSink } from '../features/output/consoleOutputSink';
import { FileOutputSink, resolveSiblingAutoOutputPath } from '../features/output/fileOutputSink';
import { parseRunArgs } from './commandArgs';

/** argv-driven wiring: input processor, matching output processor, and output sink adapters. */
export interface CliWiring {
  readonly processor: InputProcessor;
  readonly outputProcessor: OutputProcessor;
  /** Always console in current runtime flow. */
  readonly outputSink: OutputSink;
  /** Optional sibling file sink for path-based inputs. */
  readonly outputFileSink?: OutputSink;
  /** Present when argv included a positional input file path (auto-write sibling output). */
  readonly inputFilePath?: string;
}

export interface WireCliOptions {
  readonly stdinIsTTY?: boolean;
}

/** Output mirrors input channel: JSON file -> JSON; text (file, stdin, interactive) -> plain. */
function outputProcessorForSourcePath(sourcePath: string | undefined): OutputProcessor {
  if (sourcePath !== undefined && sourcePath !== '' && sourcePath.toLowerCase().endsWith('.json')) {
    return new JsonOutputProcessor();
  }
  return new PlainTextOutputProcessor();
}

/**
 * Maps `process.argv`-style args to processors and sinks.
 * Does not read input bytes except via returned processor.
 */
export function wireCliFromArgv(argv: string[], options?: WireCliOptions): CliWiring {
  const args = argv.slice(2);
  const stdinIsTTY = options?.stdinIsTTY ?? process.stdin.isTTY;
  const parsed = parseRunArgs(args);
  const outputProcessor = outputProcessorForSourcePath(parsed.sourcePath);

  if (parsed.sourcePath === undefined || parsed.sourcePath === '') {
    if (stdinIsTTY) {
      return {
        processor: new InteractiveInputProcessor(),
        outputProcessor,
        outputSink: new ConsoleOutputSink(),
      };
    }
    return {
      processor: new StdinTextInputProcessor(),
      outputProcessor,
      outputSink: new ConsoleOutputSink(),
    };
  }
  const sourcePath = parsed.sourcePath;
  if (sourcePath.toLowerCase().endsWith('.json')) {
    return {
      processor: new JsonInputProcessor(sourcePath),
      outputProcessor,
      outputSink: new ConsoleOutputSink(),
      outputFileSink: new FileOutputSink(resolveSiblingAutoOutputPath(sourcePath, outputProcessor.kind)),
      inputFilePath: sourcePath,
    };
  }
  return {
    processor: new TextInputProcessor(sourcePath),
    outputProcessor,
    outputSink: new ConsoleOutputSink(),
    outputFileSink: new FileOutputSink(resolveSiblingAutoOutputPath(sourcePath, outputProcessor.kind)),
    inputFilePath: sourcePath,
  };
}
