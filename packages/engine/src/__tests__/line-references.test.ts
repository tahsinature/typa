import { expect, it } from 'vitest';
import { TypaEngine } from '../engine';

const sheet = 'Lace 180\nAstor 180+280\nTops 300\nTarcel 250\nOrna 550\nSkirt 3325\n\n';

it.each([
  ['@6 / 2', '1,662.5'],
  ['sum(line1:line6)', '5,065'],
  ['sum(@1:@6)', '5,065'],
  ['sum(@1, line3, @6)', '3,805'],
  ['avg(@2 : line5)', '390'],
  ['sum(@1:@2, @4, max(line5:@6))', '4,215'],
  ['Half: sum(@6:@6) / 2', '1,662.5'],
])('evaluates %s on line 8', (expression, expected) => {
  expect(new TypaEngine().evaluateDocument(sheet + expression)[7].result).toBe(expected);
});

it('preserves units and skips blank lines, headings and comments', () => {
  const rows = new TypaEngine().evaluateDocument('1 kg\n\n# Items\n// note\n500 g\nsum(@1:@5)');
  expect(rows[5].result).toBe('1,500 g');
});

it.each(['@0', '@3', '@4', '@1 = 2', 'sum(@2:@1)', 'sum(@1:@3)', 'sum(@1:@999999999)', 'sum(1:2)'])(
  'rejects invalid references in %s', (expression) => {
    expect(new TypaEngine().evaluateDocument('1\n2\n' + expression)[2].error).toBeTruthy();
  },
);

it('reports broken rows instead of returning a partial total', () => {
  expect(new TypaEngine().evaluateDocument('1\n2 +\nsum(@1:@2)')[2].error).toContain('Line 2');
});

it('suggests only earlier results and includes labels', () => {
  const engine = new TypaEngine();
  engine.evaluateDocument('Lace 180\n\n2 +\n10\n20');
  expect(engine.getLineCompletions(5)).toMatchObject([
    { label: '@1', detail: 'Lace  180' },
    { label: '@4', detail: '10' },
  ]);
});
