import iso from './number-tools/iso-currencies.json';
import type { Currency } from './number-tools/currency';
import { parseDecimal } from './number-tools/format';

export type Rates = Readonly<Record<string, number>>;

/** Currency units per USD. Never mix different bases in the same table. */
export function validUsdRates(input: unknown): Record<string, number> {
  const result: Record<string, number> = {};
  if (!input || typeof input !== 'object') return result;
  for (const [code, rate] of Object.entries(input)) {
    if (/^[A-Z]{3}$/.test(code) && typeof rate === 'number' && Number.isFinite(rate) && rate > 0) {
      result[code] = rate;
    }
  }
  result.USD = 1;
  return result;
}

function ratePair(rates: Rates, from: string, to: string) {
  const source = from === 'USD' ? 1 : rates[from];
  const target = to === 'USD' ? 1 : rates[to];
  if (!Number.isFinite(source) || source <= 0 || !Number.isFinite(target) || target <= 0) return null;
  return { source, target };
}

export function exchangeRate(rates: Rates, from: string, to: string): number | null {
  const pair = ratePair(rates, from, to);
  return pair ? pair.target / pair.source : null;
}

// Preserve all input digits and round only once, at the destination's minor unit.
function decimalRatio(rate: number) {
  const [base, exponent = '0'] = String(rate).split('e');
  const [whole, fraction = ''] = base.split('.');
  const scale = fraction.length - Number(exponent);
  return {
    numerator: BigInt(whole + fraction) * 10n ** BigInt(Math.max(0, -scale)),
    denominator: 10n ** BigInt(Math.max(0, scale)),
  };
}

export function convertCurrency(amount: string, from: Currency, to: Currency, rates: Rates): string | null {
  const pair = ratePair(rates, from, to);
  const value = parseDecimal(amount);
  if (!pair || typeof value === 'string') return null;
  const digits = iso[to].digits;
  const source = decimalRatio(pair.source);
  const target = decimalRatio(pair.target);
  const numerator = BigInt(value.whole + value.fraction) * target.numerator * source.denominator * 10n ** BigInt(digits);
  const denominator = source.numerator * target.denominator * 10n ** BigInt(value.fraction.length);
  const rounded = (numerator + denominator / 2n) / denominator;
  const text = String(rounded).padStart(digits + 1, '0');
  const sign = value.negative && rounded !== 0n ? '-' : '';
  return sign + (digits ? text.slice(0, -digits) + '.' + text.slice(-digits) : text);
}
