import { describe, expect, it } from 'vitest';
import { convertCurrency, exchangeRate, validUsdRates } from '../exchange';
import { TypaEngine } from '../engine';
import { numberReport } from '../transforms/number-tools';

const rates = { USD: 1, EUR: 0.9, GBP: 0.8, BDT: 120, JPY: 150, KWD: 0.305 };

describe('shared USD exchange rates', () => {
  it('uses the same cross rates in Calculator and Number Tools', () => {
    const engine = new TypaEngine();
    engine.setCurrencyRates(rates);
    expect(exchangeRate(rates, 'BDT', 'EUR')).toBeCloseTo(0.0075);
    expect(convertCurrency('1680000.00', 'BDT', 'EUR', rates)).toBe('12600.00');
    expect(engine.evaluateDocument('1680000 BDT to EUR')[0].result).toBe('€12,600.00');
    expect(convertCurrency('12600', 'EUR', 'BDT', rates)).toBe('1680000.00');
  });

  it('rejects invalid rates and does not fill missing panel quotes from the calculator estimates', () => {
    const table = validUsdRates({ USD: 9, SAR: 3.75, AED: '3.6', ABCD: 12, EUR: Infinity, GBP: -5, CAD: 0 });
    expect(table).toEqual({ USD: 1, SAR: 3.75 });
    expect(convertCurrency('100', 'GBP', 'USD', table)).toBeNull();
    expect(convertCurrency('100', 'USD', 'EUR', table)).toBeNull();
    expect(convertCurrency('', 'USD', 'SAR', table)).toBeNull();
    expect(exchangeRate({ GBP: NaN }, 'USD', 'GBP')).toBeNull();
  });

  it('rounds at the destination precision without losing large amounts or decimal ties', () => {
    expect(convertCurrency('1.005', 'USD', 'USD', rates)).toBe('1.01');
    expect(convertCurrency('-0.01', 'USD', 'JPY', rates)).toBe('-2');
    expect(convertCurrency('0.5', 'USD', 'KWD', rates)).toBe('0.153');
    expect(convertCurrency('-0.0001', 'USD', 'EUR', rates)).toBe('0.00');
    expect(convertCurrency('9007199254740993123456789.12', 'USD', 'BDT', rates)).toBe('1080863910568919174814814694.40');
    expect(convertCurrency('10000000', 'USD', 'EUR', { EUR: 1e-7 })).toBe('1.00');
  });
});

describe('currency panel source', () => {
  it('requires a currency on the selected input, independent of the default wording', () => {
    expect(numberReport('123.45').source).toBeUndefined();
    expect(numberReport('£50 EUR').source).toBeUndefined();
    expect(numberReport('৳1,680,000.00 BDT').source).toEqual({ currency: 'BDT', amount: '1680000.00' });
    expect(numberReport('EUR 1.234,56').source).toEqual({ currency: 'EUR', amount: '1234.56' });
    expect(numberReport('$12', {}, { currency: 'off' }).source).toBeUndefined();
    const input = 'Paid 500 out of $1,000';
    expect(numberReport(input).source).toBeUndefined();
    expect(numberReport(input, {}, { index: 0 }).source).toBeUndefined();
    expect(numberReport(input, {}, { index: 1, currency: 'CAD', alternate: true }).source)
      .toEqual({ currency: 'CAD', amount: '1.000' });
  });
});
