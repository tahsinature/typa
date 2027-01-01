import { expect, it } from 'vitest';
import { extractAmounts } from '../number-tools/extract';
import { numberCurrencies } from '../number-tools/currency';
import { defaultNumberSettings, numberReport, numberToolsResult } from '../transforms/number-tools';

it.each([
  ['৳1,680,000.00 BDT', '1,680,000.00', 'BDT'],
  ['Total: $1,250.50', '1,250.50', 'USD'],
  ['EUR 1.234,56', '1,234.56', 'EUR'],
  ['₹12,34,567.89', '1,234,567.89', 'INR'],
  ['১৬,৮০,০০০ টাকা', '1,680,000', 'BDT'],
  ['(£1,500.00)', '-1,500.00', 'GBP'],
  ['Balance: -$45.99 CAD', '-45.99', 'CAD'],
  ['1 234,56 €', '1,234.56', 'EUR'],
  ['SAR ١٬٢٣٤٫٥٦', '1,234.56', 'SAR'],
  ['1,23 EUR', '1.23', 'EUR'],
  ['2,000,000,000,000,000,001.09 GBP', '2,000,000,000,000,000,001.09', 'GBP'],
])('extracts %s', (input, formatted, currency) => {
  const report = numberReport(input);
  expect(report.sections[1].rows.International).toBe(formatted);
  expect(report.sections[0].rows[currency]).toBeTruthy();
});

it('recognizes all supported ISO codes as prefixes and suffixes', () => {
  for (const { code } of numberCurrencies) {
    for (const text of [code + ' 50', '50 ' + code]) {
      expect(extractAmounts(text)[0].currency, text).toBe(code);
    }
  }
});

it('preserves the original amount and isolates overrides from saved preferences', () => {
  const input = '৳1,680,000.00 BDT';
  const settings = { ...defaultNumberSettings };
  const result = numberToolsResult(input, settings);
  expect(result.data.amounts?.[0].source).toBe(input);
  expect(result.text).toContain('BDT: Sixteen lakh eighty thousand taka only');
  expect(numberToolsResult(input, settings, { currency: 'CAD' }).text).toContain('CAD:');
  expect(settings.currency).toBe('USD');
  expect(numberReport(input, { currency: 'off' }).sections[0].rows).not.toHaveProperty('BDT');
});

it('requires a choice when more than one amount is present', () => {
  const input = 'Paid 500 out of 1,000';
  expect(numberReport(input).sections).toEqual([]);
  expect(numberReport('2 3').amounts).toHaveLength(2);
  expect(numberReport(input, {}, { index: 0 }).sections[1].rows.International).toBe('500');
  expect(numberReport(input, {}, { index: 1 }).sections[1].rows.International).toBe('1,000');
  expect(numberReport(input, {}, { index: 1, alternate: true }).sections[1].rows.International).toBe('1.000');
});

it.each(['USD 10 EUR 20', '10 USD 20 EUR', '$10\n€20', '$10 €20'])('keeps neighboring currencies separate in %s', input => {
  expect(extractAmounts(input).map(item => item.currency)).toEqual(['USD', 'EUR']);
});

it('does not assume a currency when the code conflicts with the symbol', () => {
  const input = '€100 GBP';
  const data = numberReport(input);
  expect(data.amounts?.[0].conflict).toBe(true);
  expect(data.sections[0].rows).toEqual({ English: 'One hundred' });
  expect(numberReport(input, {}, { currency: 'GBP' }).sections[0].rows.GBP).toBe('One hundred pounds only');
});
