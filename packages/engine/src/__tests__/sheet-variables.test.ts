import { expect, it } from 'vitest';
import { TypaEngine } from '../engine';

const shopping = 'মুদির দোকান 1350\nগরু 3500\nকাঁচা বাজার 170\n\n';

it('uses earlier values across breaks without counting follow-up calculations', () => {
  const engine = new TypaEngine();
  const rows = engine.evaluateDocument(shopping + [
    'total', '$total / 2', '$total + 500', '$total * 10%', '# Range', '$max - $min',
    '$prev', '$count', '$avg * 3', '$total',
  ].join('\n'));
  expect(rows.slice(4).map(row => row.result)).toEqual([
    '0', '2,510', '5,520', '502', null, '3,330', '3,330', '3', '5,020', '5,020',
  ]);
  expect(engine.summarize()).toEqual({ sum: '5,020', average: '1,673.33', count: 3 });
  expect(engine.summarize([6]).sum).toBe('2,510');
});

it('previews only results above the cursor and refreshes after edits', () => {
  const engine = new TypaEngine();
  engine.evaluateDocument(shopping + '999');
  expect(engine.getSheetCompletions(5).map(item => [item.label, item.detail])).toEqual([
    ['$total', '5,020  ·  Total'], ['$avg', '1,673.33  ·  Average'],
    ['$count', '3  ·  Number of values'], ['$min', '170  ·  Minimum'],
    ['$max', '3,500  ·  Maximum'], ['$prev', '170  ·  Previous result'],
  ]);
  engine.evaluateDocument('42\n999');
  expect(engine.getSheetCompletions(2)[0].detail).toContain('42');
});

it('tracks dependencies through variables, references and ranges until reassigned', () => {
  const engine = new TypaEngine();
  const rows = engine.evaluateDocument('10\nprice = $total\nprice += 5\nprice / 3\n@4\nprev\nsum(@1:@5)\nprice = 20\n$total');
  expect(rows.map(row => row.result)).toEqual(['10', '10', '15', '5', '5', '5', '45', '20', '30']);
  expect(engine.summarize().count).toBe(2);
});

it('preserves dollar amounts and compares compatible units in base units', () => {
  const engine = new TypaEngine();
  engine.setCurrencyRates({ CAD: 2 });
  const rows = engine.evaluateDocument('$500\nC$20\n$total\n$avg\n$max');
  expect(rows.slice(2).map(row => row.result)).toEqual(['$510.00', '$255.00', '$500.00']);
  const units = engine.evaluateDocument('2 km\n500 m\n10 kg\n$min\n$max\n$count');
  expect(units.slice(3).map(row => row.result)).toEqual(['500 m', '2 km', '2']);
});

it('keeps built-ins read-only and skips missing or failed results', () => {
  const engine = new TypaEngine();
  const rows = engine.evaluateDocument('$prev\n$min\n$avg\n$total = 8\n$count\n$total\n10 // $total\n1 / 0\n$prev');
  for (const row of rows.slice(0, 4)) expect(row.error).toBeTruthy();
  expect(rows.slice(4).map(row => row.result)).toEqual(['0', '0', '10', null, '10']);
});

it('shows ~ results without changing the footer, selection or sheet variables', () => {
  const engine = new TypaEngine();
  const rows = engine.evaluateDocument('Rent 1000\nFood 500\nTransport 200\n\n  ~ Half: 1000 / 2\n~500 * 10%');
  expect(rows[4]).toMatchObject({ item: 'Half', result: '500', excluded: true });
  expect(rows[5]).toMatchObject({ result: '50', excluded: true });
  expect(engine.summarize()).toEqual({ sum: '1,700', average: '566.67', count: 3 });
  expect(engine.summarize([3, 5, 6])).toEqual({ sum: '200', average: '200', count: 1 });
  expect(engine.getSheetCompletions(7)).toEqual(engine.getSheetCompletions(4));
  expect(engine.getLineCompletions(7).map(item => item.label)).toContain('@6');
});

it('skips ~ rows in automatic lookups but allows explicit references', () => {
  const engine = new TypaEngine();
  for (const name of ['total', 'sum', 'avg', 'prev', '$prev', '$min', '$max', '$avg', '$total']) {
    expect(engine.evaluateDocument('10\n~ 40\n' + name)[2].result).toBe('10');
  }
  const rows = engine.evaluateDocument('~ 40\n$count\n@1 / 2\nsum(@1:@3)');
  expect(rows.map(row => row.result)).toEqual(['40', '0', '20', '60']);
  expect(engine.summarize().sum).toBe('20');
});
