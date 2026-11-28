import type { AccentDefinition, AccentModeTokens, AccentName } from '@/types/theme';

export const DEFAULT_ACCENT: AccentName = 'ocean';

export const THEME_PREFS_STORAGE_KEY = 'themePrefs';

// Solid 600 + white text in light mode, solid 400 + dark text in dark mode. Accents whose 600 is too light for
// white text override `light`. utils/contrast.test.ts holds every pair to WCAG AA.
const STANDARD_LIGHT: AccentModeTokens = { solid: 600, solidHover: 700, on: 'white', text: 700 };
const STANDARD_DARK: AccentModeTokens = { solid: 400, solidHover: 300, on: 950, text: 300 };

export const ACCENTS: AccentDefinition[] = [
  {
    name: 'ocean',
    label: 'Ocean',
    scale: {
      50: '#eff6ff',
      100: '#dbeafe',
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#60a5fa',
      500: '#3b82f6',
      600: '#2563eb',
      700: '#1d4ed8',
      800: '#1e40af',
      900: '#1e3a8a',
      950: '#172554'
    },
    light: STANDARD_LIGHT,
    dark: STANDARD_DARK
  },
  {
    name: 'lavender',
    label: 'Lavender',
    scale: {
      50: '#faf5ff',
      100: '#f3e8ff',
      200: '#e9d5ff',
      300: '#d8b4fe',
      400: '#c084fc',
      500: '#a855f7',
      600: '#9333ea',
      700: '#7e22ce',
      800: '#6b21a8',
      900: '#581c87',
      950: '#3b0764'
    },
    light: STANDARD_LIGHT,
    dark: STANDARD_DARK
  },
  {
    name: 'emerald',
    label: 'Emerald',
    scale: {
      50: '#ecfdf5',
      100: '#d1fae5',
      200: '#a7f3d0',
      300: '#6ee7b7',
      400: '#34d399',
      500: '#10b981',
      600: '#059669',
      700: '#047857',
      800: '#065f46',
      900: '#064e3b',
      950: '#022c22'
    },
    light: { solid: 700, solidHover: 800, on: 'white', text: 700 },
    dark: STANDARD_DARK
  },
  {
    name: 'rose',
    label: 'Rose',
    scale: {
      50: '#fff1f2',
      100: '#ffe4e6',
      200: '#fecdd3',
      300: '#fda4af',
      400: '#fb7185',
      500: '#f43f5e',
      600: '#e11d48',
      700: '#be123c',
      800: '#9f1239',
      900: '#881337',
      950: '#4c0519'
    },
    light: STANDARD_LIGHT,
    dark: STANDARD_DARK
  },
  {
    name: 'amber',
    label: 'Amber',
    scale: {
      50: '#fffbeb',
      100: '#fef3c7',
      200: '#fde68a',
      300: '#fcd34d',
      400: '#fbbf24',
      500: '#f59e0b',
      600: '#d97706',
      700: '#b45309',
      800: '#92400e',
      900: '#78350f',
      950: '#451a03'
    },
    light: { solid: 700, solidHover: 800, on: 'white', text: 800 },
    dark: STANDARD_DARK
  },
  {
    name: 'teal',
    label: 'Teal',
    scale: {
      50: '#f0fdfa',
      100: '#ccfbf1',
      200: '#99f6e4',
      300: '#5eead4',
      400: '#2dd4bf',
      500: '#14b8a6',
      600: '#0d9488',
      700: '#0f766e',
      800: '#115e59',
      900: '#134e4a',
      950: '#042f2e'
    },
    light: { solid: 700, solidHover: 800, on: 'white', text: 700 },
    dark: STANDARD_DARK
  },
  {
    name: 'indigo',
    label: 'Indigo',
    scale: {
      50: '#eef2ff',
      100: '#e0e7ff',
      200: '#c7d2fe',
      300: '#a5b4fc',
      400: '#818cf8',
      500: '#6366f1',
      600: '#4f46e5',
      700: '#4338ca',
      800: '#3730a3',
      900: '#312e81',
      950: '#1e1b4b'
    },
    light: STANDARD_LIGHT,
    dark: STANDARD_DARK
  },
  {
    name: 'slate',
    label: 'Slate',
    scale: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
      600: '#475569',
      700: '#334155',
      800: '#1e293b',
      900: '#0f172a',
      950: '#020617'
    },
    light: STANDARD_LIGHT,
    dark: STANDARD_DARK
  }
];

export const ACCENT_NAMES: AccentName[] = ACCENTS.map(accent => accent.name);
