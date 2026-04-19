import { describe, expect, it } from 'vitest';
import {
  InteractiveInputProcessor,
  JsonInputProcessor,
  StdinTextInputProcessor,
  TextInputProcessor,
} from '../features/input/index';
import { JsonOutputProcessor, PlainTextOutputProcessor } from '../features/output/outputProcessor';
import { ConsoleOutputSink } from '../features/output/consoleOutputSink';
import { FileOutputSink } from '../features/output/fileOutputSink';
import { wireCliFromArgv } from './appWiring';

describe('Phase 4.1b — app wiring', () => {
  it('wireCliFromArgv rejects --help as unknown flag', () => {
    expect(() => wireCliFromArgv(['node', 'cli.js', '--help'])).toThrow(/unknown flag/i);
  });

  it('wireCliFromArgv uses interactive processor when no arg and stdin is TTY', () => {
    const r = wireCliFromArgv(['node', 'cli.js'], { stdinIsTTY: true });
    expect(r).toEqual({
      processor: expect.any(InteractiveInputProcessor),
      outputProcessor: expect.any(PlainTextOutputProcessor),
      outputSink: expect.any(ConsoleOutputSink),
    });
  });

  it('wireCliFromArgv uses stdin text processor when no arg and stdin is piped', () => {
    const r = wireCliFromArgv(['node', 'cli.js'], { stdinIsTTY: false });
    expect(r).toEqual({
      processor: expect.any(StdinTextInputProcessor),
      outputProcessor: expect.any(PlainTextOutputProcessor),
      outputSink: expect.any(ConsoleOutputSink),
    });
  });

  it('wireCliFromArgv treats first positional txt as text processor', () => {
    const r = wireCliFromArgv(['node', 'cli.js', './some.txt']);
    expect(r).toEqual({
      processor: expect.any(TextInputProcessor),
      outputProcessor: expect.any(PlainTextOutputProcessor),
      outputSink: expect.any(ConsoleOutputSink),
      outputFileSink: expect.any(FileOutputSink),
      inputFilePath: './some.txt',
    });
  });

  it('wireCliFromArgv routes .json path to json input and json output', () => {
    const r = wireCliFromArgv(['node', 'cli.js', './input.json']);
    expect(r).toEqual({
      processor: expect.any(JsonInputProcessor),
      outputProcessor: expect.any(JsonOutputProcessor),
      outputSink: expect.any(ConsoleOutputSink),
      outputFileSink: expect.any(FileOutputSink),
      inputFilePath: './input.json',
    });
  });
});
