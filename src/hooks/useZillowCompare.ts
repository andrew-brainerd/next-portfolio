import { create } from 'zustand';

import { ZILLOW_COMPARE_MAX } from '@/constants/zillow';

interface ZillowCompareStore {
  ids: string[];
  toggle: (id: string) => void;
  clear: () => void;
}

export const useZillowCompare = create<ZillowCompareStore>(set => ({
  ids: [],
  toggle: id =>
    set(({ ids }) => {
      if (ids.includes(id)) return { ids: ids.filter(existing => existing !== id) };
      return ids.length < ZILLOW_COMPARE_MAX ? { ids: [...ids, id] } : { ids };
    }),
  clear: () => set({ ids: [] })
}));
