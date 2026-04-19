import { describe, expect, it, vi } from 'vitest';
import { InteractiveInputProcessor } from './interactiveInputProcessor';

interface FakeReadline {
  question(prompt: string): Promise<string>;
  close(): void;
}

describe('InteractiveInputProcessor', () => {
  it('normalizes prompted answers into parser-ready four-line text', async () => {
    const answers = ['4', '(3,1)', '(0,1)(1,2)(1,1)', 'RDRU'];
    const fakeReadline: FakeReadline = {
      question: vi.fn(async () => answers.shift() ?? ''),
      close: vi.fn(),
    };
    const createInterface = () => fakeReadline;

    await expect(new InteractiveInputProcessor(createInterface).processInput()).resolves.toBe(
      ['4', '(3,1)', '(0,1)(1,2)(1,1)', 'RDRU'].join('\n'),
    );
    expect(fakeReadline.close).toHaveBeenCalledTimes(1);
  });

  it('throws for invalid grid size and still closes interface', async () => {
    const fakeReadline: FakeReadline = {
      question: vi.fn(async () => 'bad-grid'),
      close: vi.fn(),
    };
    const createInterface = () => fakeReadline;

    await expect(new InteractiveInputProcessor(createInterface).processInput()).rejects.toThrow(
      /Grid size must be a positive integer/i,
    );
    expect(fakeReadline.close).toHaveBeenCalledTimes(1);
  });
});
