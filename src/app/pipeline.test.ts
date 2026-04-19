import { describe, expect, it } from 'vitest';
import { JsonOutputProcessor, PlainTextOutputProcessor } from '../features/output/outputProcessor';
import { renderPipelineOutput } from './pipeline';

describe('Phase 4.1b — pipeline rendering', () => {
  it('renderPipelineOutput throws when parseSimulationInput rejects input', () => {
    const raw = ['2', '(5,0)', '', ''].join('\n');
    expect(() => renderPipelineOutput(raw, new PlainTextOutputProcessor())).toThrow(/line 2/i);
  });

  it('renderPipelineOutput renders JSON positions payload for json output processor', () => {
    const raw = ['2', '(0,0)', '', 'R'].join('\n');
    const rendered = renderPipelineOutput(raw, new JsonOutputProcessor());
    const parsed = JSON.parse(rendered) as {
      zombiesPositions: { x: number; y: number }[];
      creaturesPositions: { x: number; y: number }[];
    };
    expect(parsed.zombiesPositions).toEqual([{ x: 1, y: 0 }]);
    expect(parsed.creaturesPositions).toEqual([]);
  });
});
