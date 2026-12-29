import { expect, it } from 'vitest';
import { TypaEngine } from '../engine';

it('keeps Bengali expense labels and totals the three rows', () => {
  const engine = new TypaEngine();
  const rows = engine.evaluateDocument('মুদির দোকান =1350\nগরু 3500\nকাঁচা বাজার 170');
  expect(rows).toMatchObject([
    { item: 'মুদির দোকান', calculation: '1350', result: '1,350' },
    { item: 'গরু', calculation: '3500', result: '3,500' },
    { item: 'কাঁচা বাজার', calculation: '170', result: '170' },
  ]);
  expect(engine.summarize()).toMatchObject({ sum: '5,020', count: 3 });
});

it.each([
  ['চাল ৫০০', 'চাল', '৫০০', '500'],
  ['ডাল ২০০+৩০০', 'ডাল', '২০০+৩০০', '500'],
  ['বাজার খরচ: ১,৩৫০.৫০', 'বাজার খরচ', '১,৩৫০.৫০', '1,350.5'],
  ['দুধ:২.৫ kg + 500 g', 'দুধ', '২.৫ kg + 500 g', '3 kg'],
  ['র‍্যাক ৫০', 'র‍্যাক', '৫০', '50'],
  ['Café 20', 'Café', '20', '20'],
  ['किराया 500', 'किराया', '500', '500'],
  ['食費 350', '食費', '350', '350'],
])('preserves the original text of %s', (input, item, calculation, result) => {
  expect(new TypaEngine().evaluateDocument(input)[0]).toMatchObject({ input, item, calculation, result, error: null });
});

it('supports Bengali variables, functions and numbered references', () => {
  const engine = new TypaEngine();
  const rows = engine.evaluateDocument('মূল্য = ৫০০\nমূল্য += ৫০\nমূল্য / ২\nsum(@১:line৩)\nround(৩.১৪১৫৯, ২)');
  expect(rows.map((row) => row.result)).toEqual(['500', '550', '275', '1,325', '3.14']);
  expect(engine.getCompletions()).toContainEqual(expect.objectContaining({ label: 'মূল্য', kind: 'variable' }));
});
