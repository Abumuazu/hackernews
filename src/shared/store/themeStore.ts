import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandMMKVStorage } from '../lib/storage/mmkv';

type ThemePreference = 'system' | 'light' | 'dark';

interface ThemeState {
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
  cycle: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      preference: 'system',
      setPreference: preference => set({ preference }),
      cycle: () => {
        const order: ThemePreference[] = ['system', 'light', 'dark'];
        const current = get().preference;
        const next = order[(order.indexOf(current) + 1) % order.length];
        set({ preference: next });
      },
    }),
    {
      name: 'theme-preference',
      storage: createJSONStorage(() => zustandMMKVStorage),
    },
  ),
);
