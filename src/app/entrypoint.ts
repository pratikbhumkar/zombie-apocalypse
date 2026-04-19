import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from './main';

export function isLaunchedAsCli(moduleUrl: string, argv: readonly string[] = process.argv): boolean {
  return path.resolve(fileURLToPath(moduleUrl)) === path.resolve(argv[1] ?? '');
}

if (isLaunchedAsCli(import.meta.url)) {
  void main(process.argv).then((code) => {
    process.exit(code);
  });
}
