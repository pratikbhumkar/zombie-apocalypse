import { readFileSync } from 'node:fs';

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
 */
export class FileInputSource implements InputSource {
  constructor(private readonly filePath: string) {}

  readAll(): string {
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
