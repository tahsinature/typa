import { defaultNumberSettings, type NumberSettings, type Currency } from '@typa/engine';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

function getSystemTheme(): 'dark' | 'light' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function applyTheme(resolved: 'dark' | 'light') {
  if (resolved === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
}

export type PaletteStyle = 'raycast' | 'linear' | 'arc';

type SidebarView = 'compact' | 'detailed';

interface SettingsStore {
  favoriteCurrencies: Currency[];
  setFavoriteCurrencies: (codes: Currency[]) => void;
  numberTools: NumberSettings;
  setNumberTools: (options: NumberSettings) => void;
  theme: 'dark' | 'light' | 'system';
  resolvedTheme: 'dark' | 'light';
  layout: 'horizontal' | 'vertical';
  sidebarOpen: boolean;
  sidebarView: SidebarView;
  setSidebarView: (view: SidebarView) => void;
  fontSize: number;
  paletteStyle: PaletteStyle;
  setTheme: (theme: 'dark' | 'light' | 'system') => void;
  toggleTheme: () => void;
  toggleLayout: () => void;
  toggleSidebar: () => void;
  setPaletteStyle: (style: PaletteStyle) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
}

// Persisted to localStorage (shared across windows of the same origin), so a
// newly opened window inherits the current theme / layout / zoom — and these
// prefs also survive app restarts.
export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      favoriteCurrencies: ['USD', 'EUR', 'GBP', 'JPY'],
      setFavoriteCurrencies: (favoriteCurrencies) => set({ favoriteCurrencies }),
      numberTools: defaultNumberSettings,
      setNumberTools: (numberTools) => set({ numberTools }),
      theme: 'system',
      resolvedTheme: getSystemTheme(),
      layout: 'horizontal',
      sidebarOpen: true,
      sidebarView: 'detailed',
      setSidebarView: (sidebarView) => set({ sidebarView }),
      fontSize: 13,
      paletteStyle: 'raycast',

      setTheme: (theme) => {
        const resolved = theme === 'system' ? getSystemTheme() : theme;
        applyTheme(resolved);
        set({ theme, resolvedTheme: resolved });
      },

      toggleTheme: () => {
        const { resolvedTheme } = get();
        const next = resolvedTheme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        set({ theme: next, resolvedTheme: next });
      },

      setPaletteStyle: (style) => set({ paletteStyle: style }),

      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

      toggleLayout: () => {
        const { layout } = get();
        set({ layout: layout === 'horizontal' ? 'vertical' : 'horizontal' });
      },

      zoomIn: () => {
        const { fontSize } = get();
        if (fontSize < 32) set({ fontSize: fontSize + 1 });
      },

      zoomOut: () => {
        const { fontSize } = get();
        if (fontSize > 8) set({ fontSize: fontSize - 1 });
      },

      resetZoom: () => set({ fontSize: 13 }),
    }),
    {
      name: 'typa:settings',
      storage: createJSONStorage(() => localStorage),
      // resolvedTheme is derived, not persisted — it's recomputed on rehydrate.
      partialize: (s) => ({
        numberTools: s.numberTools,
        favoriteCurrencies: s.favoriteCurrencies,
        theme: s.theme,
        layout: s.layout,
        fontSize: s.fontSize,
        paletteStyle: s.paletteStyle,
        sidebarOpen: s.sidebarOpen,
        sidebarView: s.sidebarView,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        // Preserve selections saved before the searchable language picker.
        const saved = state.numberTools as NumberSettings & { english?: boolean; southAsian?: boolean; bengali?: boolean };
        if (!saved.locales) {
          const { english, southAsian, bengali, ...other } = saved;
          const locales = [];
          if (english) locales.push('en-US');
          if (southAsian) locales.push('en-IN');
          if (bengali) locales.push('bn-BD');
          state.numberTools = { ...other, locales };
        }
        const resolved = state.theme === 'system' ? getSystemTheme() : state.theme;
        applyTheme(resolved);
        state.resolvedTheme = resolved;
      },
    },
  ),
);

// React to system theme changes
window
  .matchMedia('(prefers-color-scheme: dark)')
  .addEventListener('change', (e) => {
    const { theme } = useSettingsStore.getState();
    if (theme === 'system') {
      const resolved = e.matches ? 'dark' : 'light';
      applyTheme(resolved);
      useSettingsStore.setState({ resolvedTheme: resolved });
    }
  });

// Webviews share storage, but Zustand instances need to rehydrate explicitly.
window.addEventListener('storage', (event) => {
  if (event.key === 'typa:settings' || event.key === null) {
    void useSettingsStore.persist.rehydrate();
  }
});
window.addEventListener('focus', () => {
  void useSettingsStore.persist.rehydrate();
});
