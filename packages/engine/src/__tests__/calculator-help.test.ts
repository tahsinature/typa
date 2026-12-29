import { describe, expect, it } from 'vitest';
import { TypaEngine } from '../engine';
import { FUNCTIONS } from '../calc/functions';
import { appendCalculatorExample, calculatorHelp } from '../calc/help';

describe('calculator help', () => {
  it('documents every function exactly once', () => {
    const topics = calculatorHelp.find((section) => section.title === 'Functions')!.topics;
    expect(topics.map((topic) => topic.title.split('(')[0]).sort()).toEqual(Object.keys(FUNCTIONS).sort());
  });

  for (const { topics } of calculatorHelp) {
    for (const { examples } of topics) {
      it.each(examples ?? [])('evaluates %s independently and after existing rows', (example) => {
        const engine = new TypaEngine({ now: () => 1700000000000 });
        const lines = engine.evaluateDocument(example);
        expect(lines.filter((line) => line.error)).toEqual([]);
        const result = lines[lines.length - 1].result;
        expect(result).toBeTruthy();
        for (const input of ['90', '90\n', '90\n10\n\n']) {
          const rows = engine.evaluateDocument(input + appendCalculatorExample(input, example));
          expect(rows[rows.length - 1].result).toBe(result);
        }
      });
    }
  }
});
