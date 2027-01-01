// SIX ISO 4217 List One (2026-09-17), entries with a numeric minor-unit exponent.
// https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/lists/list-one.xml
import iso from './iso-currencies.json';
import { spellNumber, type DecimalParts } from './words';

export type Currency = keyof typeof iso;

const aliases: Partial<Record<Currency, string>> = {
  USD: 'USA American', GBP: 'UK British pound', KRW: 'South Korea', KPW: 'North Korea',
  TRY: 'Turkey', CNY: 'China RMB Chinese', VND: 'Vietnam', TWD: 'Taiwan',
};

export const numberCurrencies = (Object.keys(iso) as Currency[]).map(code => ({
  code,
  name: iso[code].name,
  keywords: iso[code].regions + ' ' + (aliases[code] ?? ''),
}));

const units: Partial<Record<Currency, [string, string]>> = {
  USD: ['dollar', 'dollars'], GBP: ['pound', 'pounds'], BDT: ['taka', 'taka'],
  INR: ['rupee', 'rupees'], JPY: ['yen', 'yen'], EUR: ['euro', 'euros'],
};

function unitName(code: Currency, one: boolean) {
  const names = units[code];
  if (names) return names[one ? 0 : 1];
  const format = new Intl.NumberFormat('en', { style: 'currency', currency: code, currencyDisplay: 'name', minimumFractionDigits: 0, maximumFractionDigits: 0 });
  const name = format.formatToParts(one ? 1 : 2).find(part => part.type === 'currency')?.value;
  return name && name !== code ? name : iso[code].name;
}

// For currencies without a named subunit here, give the precise fraction in words.
function fractionName(code: Currency, one: boolean) {
  switch (code) {
    case 'GBP': return one ? 'penny' : 'pence';
    case 'BDT': return 'paisa';
    case 'INR': return one ? 'paisa' : 'paise';
    case 'AED': case 'IQD': case 'BHD': case 'JOD': case 'KWD': return 'fils';
    case 'OMR': return 'baisa';
    case 'LYD': case 'TND': return one ? 'millime' : 'millimes';
    case 'IDR': case 'MYR': return 'sen';
    case 'CNY': return 'fen';
    case 'CHF': return one ? 'centime' : 'centimes';
    case 'SAR': return one ? 'halala' : 'halalas';
    case 'USD': case 'EUR': case 'AUD': case 'CAD': case 'HKD': case 'SGD':
    case 'NZD': case 'ZAR': case 'TWD': return one ? 'cent' : 'cents';
    default: return (iso[code].digits === 4 ? 'ten-thousandth' : 'hundredth') + (one ? '' : 's');
  }
}

export function currencyWords(value: DecimalParts, code: Currency) {
  const { whole, fraction } = value;
  const { digits } = iso[code];
  if (/[1-9]/.test(fraction.slice(digits))) {
    const precision = ['zero', 'one', 'two', 'three', 'four'][digits];
    return { note: digits ? `Use at most ${precision} decimal places for ${code} wording.` : `Use a whole amount for ${code} wording.` };
  }
  const style = code === 'BDT' || code === 'INR' ? 'southAsian' : 'international';
  let amount = spellNumber({ ...value, fraction: '' }, style) + ' ' + unitName(code, whole === '1');
  const minor = Number(fraction.slice(0, digits).padEnd(digits, '0'));
  if (minor) {
    const words = spellNumber({ whole: String(minor), negative: false, fraction: '' }, 'international');
    amount += ' and ' + words.toLowerCase() + ' ' + fractionName(code, minor === 1);
  }
  return { amount: amount + ' only' };
}
