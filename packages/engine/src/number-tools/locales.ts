import { cardinals } from './cardinals';
import { spellNumber, type DecimalParts } from './words';

const languages = new Intl.DisplayNames('en', { type: 'language', languageDisplay: 'standard' });
const regions = new Intl.DisplayNames('en', { type: 'region' });
const labels: Record<string, string> = {
  'en-US': 'English (International)', 'en-IN': 'South Asian (lakh / crore)',
  'bn-BD': 'Bengali', 'hbo-IL': 'Biblical Hebrew (Israel)',
};

export const numberLocales = ['en-US', 'en-IN', 'bn-BD', ...Object.keys(cardinals)].map(code => {
  const locale = new Intl.Locale(code);
  const name = labels[code] ?? languages.of(code) ?? code;
  const region = regions.of(locale.region!) ?? '';
  const native = new Intl.DisplayNames(code, { type: 'language' }).of(locale.language);
  return { code, name, keywords: [region, native, languages.of(locale.language)].join(' ') };
}).sort((a, b) => a.name.localeCompare(b.name, 'en'));

export function localizedWords(value: DecimalParts, code: string) {
  if (code === 'en-US') return spellNumber(value, 'international');
  if (code === 'en-IN') return spellNumber(value, 'southAsian');
  if (code === 'bn-BD') return spellNumber(value, 'bengali');
  const decimal = value.fraction ? '.' + value.fraction : '';
  return cardinals[code]((value.negative ? '-' : '') + value.whole + decimal);
}

// Keep the fractional digits as text. Converting the full input to Number loses precision.
export function localizedDigits({ whole, fraction, negative }: DecimalParts, code: string) {
  const locale = code === 'bn-BD' ? 'bn-BD-u-nu-beng' : code;
  const formatter = new Intl.NumberFormat(locale);
  const signed = negative ? -BigInt(whole) : BigInt(whole);
  const integer = formatter.format(negative && whole === '0' ? -0 : signed);
  if (!fraction) return integer;
  const point = formatter.formatToParts(1.1).find(part => part.type === 'decimal')?.value ?? '.';
  return integer + point + [...fraction].map(digit => formatter.format(Number(digit))).join('');
}
