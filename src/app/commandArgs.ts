export interface ParsedRunArgs {
  readonly sourcePath?: string;
}

export function parseRunArgs(args: readonly string[]): ParsedRunArgs {
  let sourcePath: string | undefined;

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index]!;
    if (arg.startsWith('-')) {
      throw new Error(`Unknown flag: ${arg}`);
    }
    if (sourcePath !== undefined) {
      throw new Error(`Expected at most one input path argument, got extra: ${arg}`);
    }
    sourcePath = arg;
  }

  return { sourcePath };
}
