import {
  DEFAULT_MAX_INPUT_FILE_BYTES,
  type FileTextOptions,
  readTextFileWithLimit,
} from './inputFileReader';
import type { InputProcessor } from './inputProcessor';
import { normalizeJsonPayload } from './jsonInputNormalizer';

/** Reads JSON from file and normalizes it to parser-ready four-line text. */
export class JsonInputProcessor implements InputProcessor {
  readonly kind = 'json' as const;
  private readonly maxBytes: number;

  constructor(
    private readonly filePath: string,
    options?: FileTextOptions,
  ) {
    this.maxBytes = options?.maxBytes ?? DEFAULT_MAX_INPUT_FILE_BYTES;
  }

  async processInput(): Promise<string> {
    const rawJson = readTextFileWithLimit(this.filePath, this.maxBytes);
    return normalizeJsonPayload(rawJson);
  }
}
