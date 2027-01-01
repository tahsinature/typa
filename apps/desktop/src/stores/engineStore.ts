import { create } from 'zustand';
import { TypaEngine } from '@typa/engine';
import { fetchCurrencyRates, ratesExpireAt, type RateSnapshot } from '@/lib/currency';

interface EngineStore {
  engine: TypaEngine;
  snapshot: RateSnapshot | null;
  status: 'loading' | 'ready' | 'cached' | 'failed';
  loadCurrencyRates: (force?: boolean) => Promise<void>;
}

let refreshTimer: ReturnType<typeof setTimeout>;

export const useEngineStore = create<EngineStore>((set, get) => ({
  engine: new TypaEngine(),
  snapshot: null,
  status: 'ready',
  loadCurrencyRates: async (force = false) => {
    if (get().status === 'loading') return;
    clearTimeout(refreshTimer);
    set({ status: 'loading' });
    const result = await fetchCurrencyRates(force);
    const snapshot = result.snapshot ?? get().snapshot;
    if (snapshot) get().engine.setCurrencyRates(snapshot.rates);
    set({ snapshot, status: result.status });

    // Avoid retry loops when a provider returns an already expired snapshot.
    const retry = 15 * 60 * 1000;
    const delay = snapshot && result.status !== 'failed' ? ratesExpireAt(snapshot) - Date.now() : retry;
    refreshTimer = setTimeout(() => get().loadCurrencyRates(), Math.max(retry, delay));
  },
}));

void useEngineStore.getState().loadCurrencyRates();
