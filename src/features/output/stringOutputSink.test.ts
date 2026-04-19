import { describe, expect, it } from 'vitest';
import { StringOutputSink } from './stringOutputSink';

describe('StringOutputSink', () => {
  it('stores last output in memory', () => {
    const sink = new StringOutputSink();
    sink.write('a');
    sink.write('b');
    expect(sink.getOutput()).toBe('b');
  });
});
