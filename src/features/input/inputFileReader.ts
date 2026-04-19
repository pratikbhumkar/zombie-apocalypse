import { readFileSync, statSync } from 'node:fs';

/** Default cap for text file processors (1 MiB). */
export const DEFAULT_MAX_INPUT_FILE_BYTES = 1_048_576;

export interface FileTextOptions {
  readonly maxBytes?: number;
}

function formatReadError(filePath: string, error: unknown): Error {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  if (code === 'ENOENT') {
    return new Error(`Could not read input file (not found): ${filePath}`);
  }
  if (code === 'EACCES') {
    return new Error(`Could not read input file (permission denied): ${filePath}`);
  }
  const message = error instanceof Error ? error.message : String(error);
  return new Error(`Could not read input file: ${filePath} (${message})`);
}

export function readTextFileWithLimit(filePath: string, maxBytes: number): string {
  let size: number;
  try {
    size = statSync(filePath).size;
  } catch (error: unknown) {
    throw formatReadError(filePath, error);
  }
  if (size > maxBytes) {
    throw new Error(
      `Could not read input file: file too large (${size} bytes; max ${maxBytes} bytes): ${filePath}`,
    );
  }
  try {
    return readFileSync(filePath, 'utf8');
  } catch (error: unknown) {
    throw formatReadError(filePath, error);
  }
}
