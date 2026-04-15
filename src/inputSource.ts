import { readFileSync, statSync } from 'node:fs';

/** Default cap for `FileInputSource` reads (1 MiB) to avoid accidentally loading huge files into memory. */
export const DEFAULT_MAX_INPUT_FILE_BYTES = 1_048_576;

export interface FileInputSourceOptions {
  /** Override max bytes (tests use a small number; CLI uses {@link DEFAULT_MAX_INPUT_FILE_BYTES}). */
  readonly maxBytes?: number;
}

/**
 * **Adapter** port for reading raw multi-line problem input. Callers depend on this interface, not
 * `fs` or `process.stdin` directly (CLI wires concrete adapters).
 */
export interface InputSource {
  readAll(): string;
}

/**
 * Reads the entire stdin stream until EOF. Uses `readFileSync(0, 'utf8')` (fd `0`), which works on
 * macOS/Linux for piped input (`npm start < file.txt`) and TTY paste-then-`Ctrl-D`.
 *
 * **Empty stdin:** returns `''` (parsing will then fail with the usual “four lines” error).
 */
export class StdinInputSource implements InputSource {
  readAll(): string {
    try {
      return readFileSync(0, 'utf8');
    } catch {
      return '';
    }
  }
}

/**
 * Reads a UTF-8 file from disk. Intended for `argv[2]` paths when running the CLI with a fixture.
 * Rejects files larger than {@link DEFAULT_MAX_INPUT_FILE_BYTES} unless `maxBytes` is overridden in tests.
 */
export class FileInputSource implements InputSource {
  private readonly maxBytes: number;

  constructor(
    private readonly filePath: string,
    options?: FileInputSourceOptions,
  ) {
    this.maxBytes = options?.maxBytes ?? DEFAULT_MAX_INPUT_FILE_BYTES;
  }

  readAll(): string {
    let size: number;
    try {
      size = statSync(this.filePath).size;
    } catch (error: unknown) {
      const code = error && typeof error === 'object' && 'code' in error ? String((error as { code: unknown }).code) : '';
      if (code === 'ENOENT') {
        throw new Error(`Could not read input file (not found): ${this.filePath}`);
      }
      if (code === 'EACCES') {
        throw new Error(`Could not read input file (permission denied): ${this.filePath}`);
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Could not read input file: ${this.filePath} (${message})`);
    }
    if (size > this.maxBytes) {
      throw new Error(
        `Could not read input file: file too large (${size} bytes; max ${this.maxBytes} bytes): ${this.filePath}`,
      );
    }
    try {
      return readFileSync(this.filePath, 'utf8');
    } catch (error: unknown) {
      const code = error && typeof error === 'object' && 'code' in error ? String((error as { code: unknown }).code) : '';
      if (code === 'ENOENT') {
        throw new Error(`Could not read input file (not found): ${this.filePath}`);
      }
      if (code === 'EACCES') {
        throw new Error(`Could not read input file (permission denied): ${this.filePath}`);
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Could not read input file: ${this.filePath} (${message})`);
    }
  }
}

/** In-memory input for unit tests and golden scenarios (no temp files, no TTY). */
export class StringInputSource implements InputSource {
  constructor(private readonly raw: string) {}

  readAll(): string {
    return this.raw;
  }
}
