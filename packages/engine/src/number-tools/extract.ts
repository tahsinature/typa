import { CURRENCY_SYMBOLS, SYMBOLS, matchesCurrencySymbol } from '../calc/currencies';
import { numberCurrencies, type Currency } from './currency';
import { parseDecimal } from './format';

export interface AmountChoice {
  index?: number;
  alternate?: boolean;
  currency?: Currency | 'off';
}

export interface Amount {
  source: string;
  normalized: string;
  alternate?: string;
  currency?: Currency;
  conflict?: boolean;
}

const codes = new Set<string>(numberCurrencies.map(item => item.code));
const aliases: Record<string, string> = {
  ...SYMBOLS, 'টাকা': 'BDT', 'taka': 'BDT', 'Tk': 'BDT', 'Rp': 'IDR',
  'د.إ': 'AED', 'ر.س': 'SAR', '₴': 'UAH', '₡': 'CRC', '₲': 'PYG', '₸': 'KZT',
  '₭': 'LAK', '₼': 'AZN', '₾': 'GEL', '֏': 'AMD', '៛': 'KHR', '元': 'CNY',
};
for (const entry of numberCurrencies) aliases[entry.code] = entry.code;

const markers = Object.keys(aliases).sort((a, b) => b.length - a.length);
const markerPattern = markers.map(marker => marker.replace(/[.$]/g, '\\$&')).join('|');
const prefix = new RegExp('(?<![\\p{L}\\p{M}])(' + markerPattern + ')[ \\t]*$', 'iu');
const suffix = new RegExp('^[ \\t]*(' + markerPattern + ')(?![\\p{L}\\p{M}])', 'iu');

function marker(token: string | undefined) {
  if (!token) return undefined;
  // Common English words can also be ISO codes.
  if (['all', 'try', 'mad', 'pen', 'cop', 'top', 'gel'].includes(token.toLowerCase()) && token !== token.toUpperCase()) return;
  const key = markers.find(item => item.toLowerCase() === token.toLowerCase());
  if (!key) return;
  return { key, code: aliases[key] as Currency };
}

function currencyFor(left?: string, right?: string): Pick<Amount, 'currency' | 'conflict'> {
  const a = marker(left);
  const b = marker(right);
  if (!a || !b || a.code === b.code) return { currency: a?.code ?? b?.code };
  const symbol = codes.has(a.key) ? b : a;
  const explicit = symbol === a ? b : a;
  if (CURRENCY_SYMBOLS.includes(symbol.key) && matchesCurrencySymbol(symbol.key, explicit.code)) {
    return { currency: explicit.code };
  }
  return { conflict: true };
}

function separators(text: string) {
  if (/[’' \u00a0\u202f]/.test(text)) {
    return { normalized: text.replace(/[’' \u00a0\u202f]/g, '').replace(',', '.') };
  }
  const comma = text.lastIndexOf(',');
  const dot = text.lastIndexOf('.');
  const european = () => text.replace(/[.,]/g, ch => ch === ',' ? '.' : ',');
  if (comma >= 0 && dot >= 0) return { normalized: dot > comma ? text : european() };
  if (comma < 0 && dot < 0) return { normalized: text };
  const grouped = comma >= 0 ? text : european();
  const decimal = comma >= 0 ? european() : text;
  if (grouped.indexOf(',') !== grouped.lastIndexOf(',')) return { normalized: grouped };
  if (!/^[0-9]{1,3},[0-9]{3}$/.test(grouped)) return { normalized: decimal };
  const preferGroup = comma >= 0 && !grouped.startsWith('0,');
  return preferGroup
    ? { normalized: grouped.replace(',', ''), alternate: decimal }
    : { normalized: decimal, alternate: grouped.replace(',', '') };
}

function normalizeDigits(input: string) {
  return input.replace(/[০-৯٠-٩۰-۹०-९０-９]/g, d => {
    const code = d.charCodeAt(0);
    const zero = [0x09e6, 0x0660, 0x06f0, 0x0966, 0xff10].find(start => code >= start && code < start + 10)!;
    return String(code - zero);
  }).replace(/٫/g, '.').replace(/٬/g, ',').replace(/−/g, '-');
}

const numberPattern = /\d{1,3}(?:[’' \u00a0\u202f]\d{3}(?!\d))+(?:[.,]\d+)?|\d[\d.,]*|[.,]\d+/g;

export function extractAmounts(input: string): Amount[] {
  const text = normalizeDigits(input).replace(/[\u00a0\u202f]/g, ' ');
  let previousEnd = 0;
  const amounts: Amount[] = [];
  for (const match of text.matchAll(numberPattern)) {
    const raw = match[0].replace(/[.,]$/, '');
    let start = match.index!;
    let end = start + raw.length;
    // Restrict context to the immediate neighbors of each amount.
    const before = text.slice(Math.max(previousEnd, start - 40), start);
    const after = text.slice(end, end + 40);
    const innerSign = before.match(/[+-][ \t]*$/)?.[0] ?? '';
    const leading = before.slice(0, before.length - innerSign.length).match(prefix);
    let trailing = after.match(suffix);
    // In "USD 10 EUR 20" the middle code belongs to the next amount.
    if (trailing && (leading || CURRENCY_SYMBOLS.includes(trailing[1])) &&
        /^[ \t]*[+-]?\d/.test(after.slice(trailing[0].length))) {
      trailing = null;
    }
    start -= innerSign.length + (leading?.[0].length ?? 0);
    end += trailing?.[0].length ?? 0;
    const outerSign = leading ? text.slice(Math.max(0, start - 10), start).match(/[+-][ \t]*$/)?.[0] ?? '' : '';
    start -= outerSign.length;
    const open = text.slice(Math.max(0, start - 10), start).match(/\([ \t]*$/);
    const close = text.slice(end, end + 10).match(/^[ \t]*\)/);
    if (open && close) {
      start -= open[0].length;
      end += close[0].length;
    }
    const negative = (open && close) || (innerSign + outerSign).includes('-');
    const sign = negative ? '-' : '';
    const { normalized, alternate } = separators(raw);
    if (typeof parseDecimal(normalized) === 'string') return [];
    if (!leading && !trailing && /\p{L}/u.test(text[end] ?? '')) return [];
    previousEnd = end;
    amounts.push({
      source: input.slice(start, end),
      normalized: sign + normalized,
      alternate: alternate && sign + alternate,
      ...currencyFor(leading?.[1], trailing?.[1]),
    });
  }
  return amounts;
}
