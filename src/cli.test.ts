import { describe, expect, it } from 'vitest';
import { CollectingSimulationLogger } from './logger.js';
import { FileInputSource, StdinInputSource, StringInputSource } from './inputSource.js';
import { CLI_HELP_TEXT, resolveCli, runPipeline } from './cli.js';

describe('Phase 4.1b — CLI helpers', () => {
  it('resolveCli maps --help to help mode', () => {
    expect(resolveCli(['node', 'cli.js', '--help'])).toEqual({ mode: 'help' });
  });

  it('resolveCli maps -h to help mode', () => {
    expect(resolveCli(['node', 'cli.js', '-h'])).toEqual({ mode: 'help' });
  });

  it('resolveCli maps --version to version mode', () => {
    expect(resolveCli(['node', 'cli.js', '--version'])).toEqual({ mode: 'version' });
  });

  it('resolveCli maps -V to version mode', () => {
    expect(resolveCli(['node', 'cli.js', '-V'])).toEqual({ mode: 'version' });
  });

  it('resolveCli uses stdin when no file argument', () => {
    const r = resolveCli(['node', 'cli.js']);
    expect(r).toEqual({ mode: 'run', source: expect.any(StdinInputSource) });
  });

  it('resolveCli treats first positional as file path (not --help)', () => {
    const r = resolveCli(['node', 'cli.js', './some.txt']);
    expect(r).toEqual({ mode: 'run', source: expect.any(FileInputSource) });
  });

  it('runPipeline mirrors CLI success path (StringInputSource + collector)', () => {
    const raw = new StringInputSource(['2', '(0,0)', '', ''].join('\n')).readAll();
    const logger = new CollectingSimulationLogger();
    runPipeline(raw, logger);
    expect(logger.getLines()[0]).toBe(`zombies' positions:`);
  });

  it('CLI_HELP_TEXT mentions stdin and file usage', () => {
    expect(CLI_HELP_TEXT.toLowerCase()).toMatch(/stdin/);
    expect(CLI_HELP_TEXT).toMatch(/\.txt/);
  });

  it('runPipeline throws when parseSimulationInput rejects input', () => {
    const raw = ['2', '(5,0)', '', ''].join('\n');
    const logger = new CollectingSimulationLogger();
    expect(() => runPipeline(raw, logger)).toThrow(/line 2/i);
  });
});
