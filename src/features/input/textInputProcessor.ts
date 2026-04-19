import type { InputProcessor } from './inputProcessor';
import {
  DEFAULT_MAX_INPUT_FILE_BYTES,
  type FileTextOptions,
  readTextFileWithLimit,
} from './inputFileReader';

/** Reads canonical text from a UTF-8 file path. */
export class TextInputProcessor implements InputProcessor {
  readonly kind = 'text' as const;
  private readonly maxBytes: number;

  constructor(
    private readonly filePath: string,
    options?: FileTextOptions,
  ) {
    this.maxBytes = options?.maxBytes ?? DEFAULT_MAX_INPUT_FILE_BYTES;
  }

  async processInput(): Promise<string> {
    return readTextFileWithLimit(this.filePath, this.maxBytes);
  }
}
