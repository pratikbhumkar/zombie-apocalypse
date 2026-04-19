import { afterEach, describe, expect, it, vi } from 'vitest';
import { main } from './main';
import { buildPipelineOutput } from './pipeline';
import { wireCliFromArgv } from './appWiring';

vi.mock('./appWiring', () => ({
  wireCliFromArgv: vi.fn(),
}));

vi.mock('./pipeline', () => ({
  buildPipelineOutput: vi.fn(),
}));

describe('main', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns 0 and writes rendered plain output only to file sink', async () => {
    const processInput = vi.fn().mockResolvedValue('raw-input');
    const outputSinkWrite = vi.fn().mockResolvedValue(undefined);
    const outputFileSinkWrite = vi.fn().mockResolvedValue(undefined);

    vi.mocked(wireCliFromArgv).mockReturnValue({
      processor: { kind: 'text', processInput },
      outputProcessor: { kind: 'plain', processOutput: vi.fn() },
      outputSink: { kind: 'console', write: outputSinkWrite },
      outputFileSink: { kind: 'file', write: outputFileSinkWrite },
      inputFilePath: './input.txt',
    });
    vi.mocked(buildPipelineOutput).mockReturnValue({
      result: { events: [], summary: { zombies: [], creatures: [] } },
      rendered: 'rendered',
    });

    await expect(main(['node', 'entrypoint.js', './input.txt'])).resolves.toBe(0);
    expect(processInput).toHaveBeenCalledTimes(1);
    expect(buildPipelineOutput).toHaveBeenCalledWith(
      'raw-input',
      expect.objectContaining({ kind: 'plain' }),
      expect.any(Object),
    );
    expect(outputSinkWrite).not.toHaveBeenCalled();
    expect(outputFileSinkWrite).toHaveBeenCalledWith('rendered');
  });

  it('returns 0 and writes rendered json output to console and file sinks', async () => {
    const outputSinkWrite = vi.fn().mockResolvedValue(undefined);
    const outputFileSinkWrite = vi.fn().mockResolvedValue(undefined);
    vi.mocked(wireCliFromArgv).mockReturnValue({
      processor: { kind: 'json', processInput: vi.fn().mockResolvedValue('raw-json') },
      outputProcessor: { kind: 'json', processOutput: vi.fn() },
      outputSink: { kind: 'console', write: outputSinkWrite },
      outputFileSink: { kind: 'file', write: outputFileSinkWrite },
      inputFilePath: './input.json',
    });
    vi.mocked(buildPipelineOutput).mockReturnValue({
      result: { events: [], summary: { zombies: [], creatures: [] } },
      rendered: '{ "ok": true }',
    });

    await expect(main(['node', 'entrypoint.js', './input.json'])).resolves.toBe(0);
    expect(outputSinkWrite).toHaveBeenCalledWith('{ "ok": true }');
    expect(outputFileSinkWrite).toHaveBeenCalledWith('{ "ok": true }');
  });

  it('returns 1 and writes to stderr when argv wiring throws', async () => {
    vi.mocked(wireCliFromArgv).mockImplementation(() => {
      throw new Error('Unknown flag: --help');
    });
    const stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);

    await expect(main(['node', 'entrypoint.js', '--help'])).resolves.toBe(1);
    expect(stderrSpy).toHaveBeenCalledWith(expect.stringContaining('Unknown flag: --help'));
  });

  it('returns 1 and writes to stderr when input processing throws', async () => {
    vi.mocked(wireCliFromArgv).mockReturnValue({
      processor: {
        kind: 'interactive',
        processInput: vi.fn().mockRejectedValue(new Error('cannot read input')),
      },
      outputProcessor: { kind: 'plain', processOutput: vi.fn() },
      outputSink: { kind: 'console', write: vi.fn().mockResolvedValue(undefined) },
    });
    const stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);

    await expect(main(['node', 'entrypoint.js'])).resolves.toBe(1);
    expect(stderrSpy).toHaveBeenCalledWith(expect.stringContaining('cannot read input'));
  });

  it('returns 1 and writes to stderr when pipeline or sink write fails', async () => {
    vi.mocked(wireCliFromArgv).mockReturnValue({
      processor: { kind: 'text', processInput: vi.fn().mockResolvedValue('raw-input') },
      outputProcessor: { kind: 'json', processOutput: vi.fn() },
      outputSink: {
        kind: 'console',
        write: vi.fn().mockRejectedValue(new Error('sink write failed')),
      },
    });
    vi.mocked(buildPipelineOutput).mockReturnValue({
      result: { events: [], summary: { zombies: [], creatures: [] } },
      rendered: 'rendered',
    });
    const stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);

    await expect(main(['node', 'entrypoint.js'])).resolves.toBe(1);
    expect(stderrSpy).toHaveBeenCalledWith(expect.stringContaining('sink write failed'));
  });
});
