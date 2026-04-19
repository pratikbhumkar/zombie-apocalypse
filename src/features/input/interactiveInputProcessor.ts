import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import type { InputProcessor } from './inputProcessor';
import { parseCoordinate, parseCreatureLine } from './interactiveInputParser';
import { normalizeInput } from './normalizeInput';

interface InteractiveReadline {
  question(prompt: string): Promise<string>;
  close(): void;
}

type CreateInterfaceFn = (options: {
  input: NodeJS.ReadableStream;
  output: NodeJS.WritableStream;
}) => InteractiveReadline;

/** Interactive terminal processor: asks user questions and returns normalized parser text. */
export class InteractiveInputProcessor implements InputProcessor {
  readonly kind = 'interactive' as const;
  private readonly createInterface: CreateInterfaceFn;

  constructor(createInterface: CreateInterfaceFn = readline.createInterface as CreateInterfaceFn) {
    this.createInterface = createInterface;
  }

  async processInput(): Promise<string> {
    const rl = this.createInterface({ input, output });
    try {
      const gridRaw = (await rl.question('Grid size N: ')).trim();
      const gridSize = Number(gridRaw);
      if (!Number.isInteger(gridSize) || gridSize <= 0) {
        throw new Error('Grid size must be a positive integer');
      }
      const zombieStart = parseCoordinate(await rl.question('Zombie start (x,y): '), 'Zombie start');
      const creaturePositions = parseCreatureLine(
        await rl.question('Creatures line (e.g. (0,1)(1,2), empty allowed): '),
      );
      const moves = (await rl.question('Moves (R/L/U/D, empty allowed): ')).trim();
      return normalizeInput({
        gridSize,
        zombieStart,
        creaturePositions,
        moves,
      });
    } finally {
      rl.close();
    }
  }
}
