import fs from 'node:fs';
import path from 'node:path';
import type { OutputProcessor } from './outputProcessor';
import type { OutputSink } from './outputSink';

/** Sibling path: same directory as input, fixed basename by output kind. */
export function resolveSiblingAutoOutputPath(
  inputFilePath: string,
  outputKind: OutputProcessor['kind'],
): string {
  return path.join(
    path.dirname(inputFilePath),
    outputKind === 'json' ? 'output.json' : 'output.txt',
  );
}

export class FileOutputSink implements OutputSink {
  readonly kind = 'file' as const;

  constructor(private readonly outputPath: string) {}

  write(output: string): void {
    fs.writeFileSync(this.outputPath, output, 'utf8');
  }
}
