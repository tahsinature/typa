import { validUsdRates, type Rates } from '@typa/engine';

const API_URL = 'https://open.er-api.com/v6/latest/USD';
const CACHE_KEY = 'typa:currency-rates';
const CACHE_TTL = 4 * 60 * 60 * 1000;

export interface RateSnapshot {
  rates: Rates;
  timestamp: number;
  published?: number;
  nextUpdate?: number;
}

export function ratesExpireAt(snapshot: RateSnapshot) {
  return Math.min(snapshot.timestamp + CACHE_TTL, snapshot.nextUpdate ?? Infinity);
}

function readCache(): RateSnapshot | null {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null');
    if (!Number.isFinite(cached?.timestamp)) return null;
    const rates = validUsdRates(cached.rates);
    return Object.keys(rates).length > 1 ? { ...cached, rates } : null;
  } catch {
    return null;
  }
}

function milliseconds(seconds: unknown) {
  return typeof seconds === 'number' && Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : undefined;
}

export async function fetchCurrencyRates(force = false) {
  const cached = readCache();
  if (!force && cached && Date.now() < ratesExpireAt(cached)) {
    return { snapshot: cached, status: 'cached' as const };
  }
  try {
    const response = await fetch(API_URL, { cache: 'no-store', signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error('Exchange rate request failed');
    const data = await response.json();
    const rates = validUsdRates(data.rates);
    if (data.result !== 'success' || data.base_code !== 'USD' || Object.keys(rates).length < 2) {
      throw new Error('Invalid USD rate table');
    }
    const snapshot = {
      rates,
      timestamp: Date.now(),
      published: milliseconds(data.time_last_update_unix),
      nextUpdate: milliseconds(data.time_next_update_unix),
    };
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot));
    } catch {
      // Rates remain usable in memory if storage is unavailable.
    }
    return { snapshot, status: 'ready' as const };
  } catch {
    return { snapshot: cached, status: 'failed' as const };
  }
}
