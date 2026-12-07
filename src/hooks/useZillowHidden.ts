import { create } from 'zustand';

interface ZillowHiddenStore {
  // Hides and unhides made on this page, by address, ahead of the next fetch
  overrides: Record<string, boolean>;
  setHidden: (address: string, hidden: boolean) => void;
}

export const useZillowHidden = create<ZillowHiddenStore>(set => ({
  overrides: {},
  setHidden: (address, hidden) => set(({ overrides }) => ({ overrides: { ...overrides, [address]: hidden } }))
}));
