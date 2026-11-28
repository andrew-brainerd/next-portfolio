import { create } from 'zustand';
import { ACCENT_NAMES, DEFAULT_ACCENT, THEME_PREFS_STORAGE_KEY } from '@/constants/accents';
import type { AccentName, ColorMode, ColorModePreference, ThemePreferences } from '@/types/theme';
import { parseThemePreferences } from '@/utils/theme';

interface ThemeStore extends ThemePreferences {
  // The preference with "system" resolved; pages not yet migrated still render dark
  resolvedMode: ColorMode;
  setResolvedMode: (mode: ColorMode) => void;
  hydrated: boolean;
  hydrate: () => void;
  setMode: (mode: ColorModePreference) => void;
  setAccent: (accent: AccentName) => void;
  setPreferences: (preferences: ThemePreferences) => void;
}

const readStored = (): ThemePreferences => {
  try {
    return parseThemePreferences(
      JSON.parse(localStorage.getItem(THEME_PREFS_STORAGE_KEY) ?? 'null'),
      ACCENT_NAMES,
      DEFAULT_ACCENT
    );
  } catch {
    return { mode: 'system', accent: DEFAULT_ACCENT };
  }
};

const persist = (preferences: ThemePreferences) => {
  try {
    localStorage.setItem(THEME_PREFS_STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // Storage blocked (private mode); the choice still applies for this page view
  }
};

// <html> attributes are applied by ThemeProvider, which also knows the route and the system setting
export const useTheme = create<ThemeStore>((set, get) => ({
  mode: 'system',
  accent: DEFAULT_ACCENT,
  resolvedMode: 'dark',
  setResolvedMode: resolvedMode => set({ resolvedMode }),
  hydrated: false,
  hydrate: () => set({ ...readStored(), hydrated: true }),
  setMode: mode => {
    const next = { mode, accent: get().accent };
    persist(next);
    set(next);
  },
  setAccent: accent => {
    const next = { mode: get().mode, accent };
    persist(next);
    set(next);
  },
  setPreferences: preferences => {
    persist(preferences);
    set(preferences);
  }
}));
