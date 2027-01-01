import { describe, expect, it } from 'vitest';
import { numberCurrencies } from '../number-tools/currency';
import { numberLocales } from '../number-tools/locales';
import { defaultNumberSettings, numberReport, numberToolsResult } from '../transforms/number-tools';

describe('Number Tools localization', () => {
  it('renders a distinct spelling and formatting row for every selectable locale', () => {
    const locales = numberLocales.map(item => item.code);
    expect(locales).toHaveLength(75);
    const [words, formats] = numberReport('-42.05', {
      locales, currency: 'off', compact: false, scientific: false,
    }).sections;
    expect(words.note).toBeUndefined();
    for (const section of [words, formats]) {
      expect(Object.keys(section.rows)).toHaveLength(locales.length);
      expect(Object.values(section.rows).every(value => value && !value.includes('undefined'))).toBe(true);
    }
  });

  it('keeps locale choices independent from currency and preserves fractional zeros', () => {
    const { text } = numberToolsResult('1234.050', {
      ...defaultNumberSettings, locales: ['de-DE', 'fr-FR'], currency: 'KWD',
    });
    expect(text).toContain('1.234,050');
    expect(text).toContain('mille deux cent trente-quatre');
    expect(text).toContain('fifty fils');
    expect(text).not.toContain('English:');
  });

  it('provides whole amount wording for every monetary code', () => {
    expect(numberCurrencies).toHaveLength(165);
    for (const { code, name, keywords } of numberCurrencies) {
      expect(name && keywords).toBeTruthy();
      const section = numberReport('1', { locales: [], currency: code }).sections[0];
      expect(section.rows[code]).toMatch(/^One .+ only$/);
    }
  });

  it('respects ISO minor units and never silently rounds', () => {
    const amount = (input: string, currency: 'JPY' | 'KWD' | 'CLF' | 'AED') =>
      numberReport(input, { currency }).sections[0];
    expect(amount('1.00', 'JPY').rows.JPY).toBe('One yen only');
    expect(amount('1.01', 'JPY').note).toContain('whole amount');
    expect(amount('1.005', 'KWD').rows.KWD).toBe('One Kuwaiti dinar and five fils only');
    expect(amount('1.0001', 'KWD').note).toContain('three decimal places');
    expect(amount('1.0001', 'CLF').rows.CLF).toContain('one ten-thousandth');
    expect(amount('1.00001', 'CLF').note).toContain('four decimal places');
    expect(amount('1.05', 'AED').rows.AED).toContain('five fils');
  });
});
