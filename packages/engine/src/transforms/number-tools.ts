import { formats, parseDecimal, representations } from '../number-tools/format';
import { currencyWords, type Currency } from '../number-tools/currency';
import { localizedDigits, localizedWords, numberLocales } from '../number-tools/locales';
import { extractAmounts, type Amount, type AmountChoice } from '../number-tools/extract';
import { registerTransform } from './registry';


export const defaultNumberSettings = {
  locales: ['en-US'],
  currency: 'USD' as Currency | 'off',
  compact: true,
  scientific: true,
  bases: true,
  properties: true,
};
export type NumberSettings = typeof defaultNumberSettings;

export interface NumberSection {
  title: string;
  rows: Record<string, string>;
  note?: string;
}

export interface NumberReport {
  sections: NumberSection[];
  error?: string;
  amounts?: Amount[];
  source?: { currency: Currency; amount: string };
}

export function numberReport(input: string, settings: Partial<NumberSettings> = {}, choice: AmountChoice = {}): NumberReport {
  if (!input.trim()) return { sections: [] };
  const amounts = extractAmounts(input);
  if (!amounts.length) {
    const error = parseDecimal(input);
    return { sections: [], error: typeof error === 'string' ? error : 'Check the number format.' };
  }
  const amount = amounts[choice.index ?? (amounts.length === 1 ? 0 : -1)];
  if (!amount) return { sections: [], amounts };
  const normalized = choice.alternate && amount.alternate ? amount.alternate : amount.normalized;
  const value = parseDecimal(normalized);
  if (typeof value === 'string') return { sections: [], error: value };
  const options = { ...defaultNumberSettings, ...settings };
  if (choice.currency) options.currency = choice.currency;
  else if (options.currency !== 'off') {
    if (amount.conflict) options.currency = 'off';
    else if (amount.currency) options.currency = amount.currency;
  }
  const sections: NumberSection[] = [];
  const words: Record<string, string> = {};
  const formatted: Record<string, string> = {};
  const all = formats(value);
  const notes: string[] = [];
  for (const code of options.locales) {
    const locale = numberLocales.find(item => item.code === code);
    if (!locale) continue;
    const label = code === 'en-IN' ? 'South Asian' : locale.name;
    formatted[code === 'en-US' ? 'International' : label] = localizedDigits(value, code);
    try {
      words[code === 'en-US' ? 'English' : label] = localizedWords(value, code);
    } catch {
      notes.push(`Spelling is unavailable for this value in ${label}.`);
    }
  }
  if (options.currency !== 'off') {
    const result = currencyWords(value, options.currency);
    if (result.amount) words[options.currency] = result.amount;
    if (result.note) notes.push(result.note);
  }
  const note = notes.join(' ') || undefined;
  if (options.compact) formatted.Compact = all.Compact;
  if (options.scientific) formatted.Scientific = all.Scientific;
  if (Object.keys(words).length || note) sections.push({ title: 'In words', rows: words, note });
  if (Object.keys(formatted).length) sections.push({ title: 'Formatting', rows: formatted });

  const integer = !/[1-9]/.test(value.fraction);
  if (options.bases && integer) sections.push({ title: 'Number bases', rows: representations(value) });
  if (options.properties) {
    const zero = integer && value.whole === '0';
    sections.push({
      title: 'Properties',
      rows: {
        'Whole digits': String(value.whole.length),
        'Decimal places': String(value.fraction.length),
        Sign: zero ? 'Zero' : value.negative ? 'Negative' : 'Positive',
        Integer: integer ? 'Yes' : 'No',
        ...(integer ? { Parity: BigInt(value.whole) % 2n ? 'Odd' : 'Even' } : {}),
      },
    });
  }
  // A default wording preference alone does not imply the input is money.
  const currency = choice.currency ?? amount.currency;
  const source = currency && currency !== 'off' ? { currency, amount: normalized.replace(/,/g, '') } : undefined;
  return { sections, amounts, source };
}

export function numberToolsResult(input: string, settings?: NumberSettings, choice?: AmountChoice) {
  const data = numberReport(input, settings, choice);
  if (data.amounts && data.amounts.length > 1 && choice?.index === undefined) {
    return { text: 'Choose an amount in Dashboard.', data };
  }
  const text = data.sections.map(section => {
    const lines = Object.entries(section.rows).map(([label, result]) => label + ': ' + result);
    if (section.note) lines.push(section.note);
    return [section.title, ...lines].join('\n');
  }).join('\n\n');
  return { text: data.error ?? text, data };
}

registerTransform({
  id: 'number-tools',
  name: 'Number Tools',
  description: 'Spell numbers, write currency amounts in words and compare formats, bases and properties.',
  category: 'Numbers',
  inputViews: [],
  outputViews: ['number-tools', 'raw-output'],
  fn: input => numberToolsResult(input),
});
