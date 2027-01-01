import { describe, expect, it } from 'vitest';
import { getTransform, searchTransforms } from '../transforms';
import { defaultNumberSettings, numberReport, numberToolsResult } from '../transforms/number-tools';

const regional = { locales: ['en-US', 'en-IN', 'bn-BD'], currency: 'BDT' as const };

function rows(input: string) {
  return Object.assign({}, ...numberReport(input, regional).sections.map(section => section.rows));
}

describe('Number Tools', () => {
  it('is searchable and supplies the selected currency in plain text', async () => {
    const tool = getTransform('number-tools')!;
    expect(searchTransforms('spell')).toContain(tool);
    const report = await tool.fn('1.01');
    expect(report).toMatchObject({ text: expect.stringContaining('USD: One dollar and one cent only') });
  });

  it('keeps regional outputs opt-in in both views', () => {
    const input = '1,680,000.00';
    const { text, data } = numberToolsResult(input);
    expect(text).toContain('USD: One million six hundred eighty thousand dollars only');
    expect(text).not.toMatch(/Bengali|South Asian|BDT|[০-৯]/);
    expect(Object.keys(data.sections[0].rows)).toEqual(['English', 'USD']);
    const custom = numberToolsResult(input, {
      ...defaultNumberSettings, ...regional, locales: ['en-IN', 'bn-BD'], bases: false, properties: false,
      compact: false, scientific: false,
    });
    expect(custom.text).toContain('Bengali: ১৬,৮০,০০০.০০');
    expect(custom.text).toContain('South Asian: 16,80,000.00');
    expect(custom.text).not.toMatch(/English|International|USD|Number bases|Properties|Compact|Scientific/);
    expect(numberReport('50', { currency: 'off' }).sections[0].rows).toEqual({ English: 'Fifty' });
  });

  it('spells Bengali input in both numbering systems', () => {
    expect(rows('১২,৩৪,৫৬৭.৮৯')).toMatchObject({
      English: 'One million two hundred thirty-four thousand five hundred sixty-seven point eight nine',
      'South Asian': '12,34,567.89',
      Bengali: '১২,৩৪,৫৬৭.৮৯',
      BDT: 'Twelve lakh thirty-four thousand five hundred sixty-seven taka and eighty-nine paisa only',
      International: '1,234,567.89',
      Compact: '1.23M',
      Scientific: '1.23456789 × 10⁶',
    });
    expect(numberReport('1,234,567.89', regional).sections[0].rows.Bengali)
      .toBe('বারো লক্ষ চৌত্রিশ হাজার পাঁচশ সাতষট্টি দশমিক আট নয়');
  });

  it('handles zeros, signs, leading fractional zeros and trailing decimal places', () => {
    expect(rows('-000.00')).toMatchObject({ Sign: 'Zero', Integer: 'Yes', Binary: '0', BDT: 'Zero taka only' });
    expect(rows('−.0050')).toMatchObject({
      English: 'Minus zero point zero zero five zero', Scientific: '-5 × 10⁻³', Integer: 'No',
    });
    const result = numberReport('0.005');
    expect(result.sections[0].note).toContain('two decimal places');
    expect(rows('0.005')).not.toHaveProperty('Binary');
    expect(rows('0.005')).not.toHaveProperty('BDT');
    expect(rows('123.45000').BDT).toContain('forty-five paisa');
  });

  it('retains exact integers beyond the safe range', () => {
    const input = '900719925474099312345678901';
    const result = rows(input);
    expect(result.International).toBe('900,719,925,474,099,312,345,678,901');
    expect(BigInt('0b' + result.Binary)).toBe(BigInt(input));
    expect(result.Parity).toBe('Odd');
    expect(result.English).toContain('septillion');
    expect(rows('999999').Compact).toBe('1M');
  });

  it('uses supported representations only', () => {
    expect(rows('1994.0')).toMatchObject({ Roman: 'MCMXCIV', Hexadecimal: '7CA', Octal: '3712' });
    expect(rows('3999').Roman).toBe('MMMCMXCIX');
    for (const input of ['0', '-1', '4000', '2.2']) expect(rows(input)).not.toHaveProperty('Roman');
    expect(rows('-15').Hexadecimal).toBe('-F');
  });

  it('uses local scales and currency plurals', () => {
    expect(numberReport('1000000000000', regional).sections[0].rows['South Asian']).toBe('One lakh crore');
    expect(numberReport('10000000', regional).sections[0].rows.Bengali).toBe('এক কোটি');
    expect(numberReport('1.02', { currency: 'INR' }).sections[0].rows.INR).toBe('One rupee and two paise only');
    expect(numberReport('2.01', { currency: 'GBP' }).sections[0].rows.GBP).toBe('Two pounds and one penny only');
    expect(numberReport('2.50', { currency: 'EUR' }).sections[0].rows.EUR).toBe('Two euros and fifty cents only');
  });

  it('rejects malformed input without producing partial results', () => {
    expect(numberReport('  ')).toEqual({ sections: [] });
    for (const input of ['.', '1,2,3', '12.3.4', '123,45,678', '123abc', '1'.repeat(67), '.' + '1'.repeat(101)]) {
      expect(numberReport(input)).toEqual({ error: expect.any(String), sections: [] });
    }
  });
});
