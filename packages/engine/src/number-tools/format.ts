import { maxWholeDigits, type DecimalParts } from './words';

const digits = '০১২৩৪৫৬৭৮৯';
const grouped = /^(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+|[0-9]{1,2}(?:,[0-9]{2})+,[0-9]{3})$/;

export function parseDecimal(input: string): DecimalParts | string {
  const text = input.trim().replace(/[০-৯]/g, d => String(digits.indexOf(d)));
  const match = text.match(/^([+−-]?)([0-9,]*)(?:\.([0-9]*))?$/);
  if (!match || (!match[2] && !match[3])) return 'Enter one number, such as 1,234.56 or -42.';
  const [, sign, integer, fraction = ''] = match;
  if (integer && !grouped.test(integer)) return 'Check comma placement. Try 1,234,567.';
  const whole = integer.replace(/,/g, '').replace(/^0+/, '') || '0';
  if (whole.length > maxWholeDigits || fraction.length > 100) {
    return `Use up to ${maxWholeDigits} whole digits and 100 decimal places.`;
  }
  return { whole, fraction, negative: (sign === '-' || sign === '−') && /[1-9]/.test(whole + fraction) };
}

function scientific({ whole, fraction }: DecimalParts) {
  const all = whole + fraction;
  const start = all.search(/[1-9]/);
  if (start < 0) return '0';
  const significant = all.slice(start).replace(/0+$/, '');
  const coefficient = significant[0] + (significant.length > 1 ? '.' + significant.slice(1) : '');
  const exponent = String(whole.length - start - 1).replace(/./g, d => d === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);
  return coefficient + ' × 10' + exponent;
}

function compact({ whole, fraction }: DecimalParts) {
  const suffixes = ['', 'K', 'M', 'B', 'T'];
  const group = Math.min(Math.floor((whole.length - 1) / 3), suffixes.length - 1);
  if (!group) return whole + (fraction ? '.' + fraction : '');
  const point = whole.length - group * 3;
  const rounded = (BigInt(whole.slice(0, point + 3)) + 5n) / 10n;
  if (rounded === 100000n && group < suffixes.length - 1) return '1' + suffixes[group + 1];
  const decimal = String(rounded % 100n).padStart(2, '0').replace(/0+$/, '');
  return String(rounded / 100n) + (decimal ? '.' + decimal : '') + suffixes[group];
}

export function formats(parts: DecimalParts) {
  const sign = parts.negative ? '-' : '';
  return {
    Compact: sign + compact(parts),
    Scientific: sign + scientific(parts),
  };
}

function roman(n: number) {
  const symbols = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ] as const;
  let result = '';
  for (const [value, symbol] of symbols) {
    result += symbol.repeat(Math.floor(n / value));
    n %= value;
  }
  return result;
}

export function representations({ whole, negative }: DecimalParts) {
  const n = BigInt(whole) * (negative ? -1n : 1n);
  return {
    Binary: n.toString(2),
    Octal: n.toString(8),
    Hexadecimal: n.toString(16).toUpperCase(),
    ...(n > 0 && n < 4000 ? { Roman: roman(Number(n)) } : {}),
  };
}
