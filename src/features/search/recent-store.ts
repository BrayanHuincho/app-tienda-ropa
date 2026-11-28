import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface RecentState {
  recent: string[];
  add: (q: string) => void;
  remove: (q: string) => void;
  clear: () => void;
}

export const useRecentSearches = create<RecentState>()(
  persist(
    (set) => ({
      recent: [],
      add: (q) => {
        const t = q.trim();
        if (t.length < 2) return;
        set((s) => ({ recent: [t, ...s.recent.filter((r) => r.toLowerCase() !== t.toLowerCase())].slice(0, 8) }));
      },
      remove: (q) => set((s) => ({ recent: s.recent.filter((r) => r !== q) })),
      clear: () => set({ recent: [] }),
    }),
    { name: 'search-recent', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
