import { describe, expect, it } from 'vitest';
import { ConsoleOutputSink } from './consoleOutputSink';

describe('ConsoleOutputSink', () => {
  it('writes provided output using injected writer', () => {
    let captured = '';
    const sink = new ConsoleOutputSink((output) => {
      captured = output;
    });

    sink.write('hello');
    expect(captured).toBe('hello');
  });
});
