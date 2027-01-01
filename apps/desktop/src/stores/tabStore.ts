import type { AmountChoice } from '@typa/engine';
import { create } from 'zustand';

export interface Tab {
  id: string;
  label: string;
  customLabel: boolean;
  inputs: string[];
  output: string;
  // Optional structured payload set by transforms that produce richer data
  // (e.g. phone-format). Not persisted; rebuilt on input change.
  outputData?: unknown;
  amountChoice?: AmountChoice;
  selectedTransformId: string | null;
  lastExecMs: number | null;
}

interface TabStore {
  tabs: Tab[];
  activeTabId: string;
  addTab: () => void;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  updateInput: (id: string, index: number, text: string) => void;
  chooseAmount: (id: string, choice: AmountChoice) => void;
  updateOutput: (id: string, text: string, data?: unknown) => void;
  updateExecTime: (id: string, ms: number) => void;
  setSelectedTransform: (id: string, transformId: string | null) => void;
  renameTab: (id: string, label: string) => void;
  reorderTabs: (fromIndex: number, toIndex: number) => void;
}

let nextLabel = 1;

function genId(): string {
  return `tab-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function getLastTransformId(): string {
  try {
    return localStorage.getItem('typa:lastTransformId') ?? 'calculator';
  } catch {
    return 'calculator';
  }
}

function createTab(): Tab {
  const id = genId();
  return {
    id,
    label: `Tab ${nextLabel++}`,
    customLabel: false,
    inputs: [''],
    output: '',
    selectedTransformId: getLastTransformId(),
    lastExecMs: null,
  };
}

const initialTab = createTab();

export const useTabStore = create<TabStore>((set, get) => ({
  tabs: [initialTab],
  activeTabId: initialTab.id,

  addTab: () => {
    const tab = createTab();
    set((s) => ({ tabs: [...s.tabs, tab], activeTabId: tab.id }));
  },

  closeTab: (id) => {
    const { tabs, activeTabId } = get();
    if (tabs.length <= 1) return;

    const idx = tabs.findIndex((t) => t.id === id);
    const newTabs = tabs.filter((t) => t.id !== id);
    const newActive =
      activeTabId === id
        ? newTabs[Math.min(idx, newTabs.length - 1)].id
        : activeTabId;

    set({ tabs: newTabs, activeTabId: newActive });
  },

  setActiveTab: (id) => set({ activeTabId: id }),

  updateInput: (id, index, text) => {
    set((s) => ({
      tabs: s.tabs.map((t) => {
        if (t.id !== id) return t;
        const inputs = [...t.inputs];
        while (inputs.length <= index) inputs.push('');
        inputs[index] = text;
        return { ...t, inputs, amountChoice: undefined };
      }),
    }));
  },

  chooseAmount: (id, amountChoice) => set(s => ({
    tabs: s.tabs.map(tab => tab.id === id ? { ...tab, amountChoice } : tab),
  })),

  updateOutput: (id, text, data) => {
    set((s) => ({
      tabs: s.tabs.map((t) => (t.id === id ? { ...t, output: text, outputData: data } : t)),
    }));
  },

  updateExecTime: (id, ms) => {
    set((s) => ({
      tabs: s.tabs.map((t) => (t.id === id ? { ...t, lastExecMs: ms } : t)),
    }));
  },

  setSelectedTransform: (id, transformId) => {
    if (transformId) {
      try { localStorage.setItem('typa:lastTransformId', transformId); } catch {}
    }
    set((s) => ({
      tabs: s.tabs.map((t) =>
        t.id === id ? { ...t, selectedTransformId: transformId } : t,
      ),
    }));
  },

  renameTab: (id, label) => {
    set((s) => ({
      tabs: s.tabs.map((t) => (t.id === id ? { ...t, label, customLabel: true } : t)),
    }));
  },

  reorderTabs: (fromIndex, toIndex) => {
    set((s) => {
      const newTabs = [...s.tabs];
      const [moved] = newTabs.splice(fromIndex, 1);
      newTabs.splice(toIndex, 0, moved);
      return { tabs: newTabs };
    });
  },
}));
