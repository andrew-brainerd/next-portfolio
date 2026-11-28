'use client';

import { ACCENTS } from '@/constants/accents';
import type { AccentName } from '@/types/theme';
import { useTheme } from 'hooks/useTheme';
import { useWin95Mode } from 'hooks/useWin95Mode';

// Windows 95 mode is presented as one more option alongside the accent colors,
// even though it's a separate (structural) mode rather than a palette swap.
export const WIN95_OPTION_ID = 'win95';

export interface ThemeOption {
  id: string;
  label: string;
  swatches: string[];
}

export const themeOptions: ThemeOption[] = [
  ...ACCENTS.map(accent => ({
    id: accent.name,
    label: accent.label,
    swatches: [accent.scale[600], accent.scale[400], accent.scale[800]]
  })),
  { id: WIN95_OPTION_ID, label: 'Windows 95', swatches: ['#c0c0c0', '#000080', '#008080'] }
];

interface ThemeSelection {
  options: ThemeOption[];
  activeId: string;
  select: (id: string) => void;
}

// Single source of truth for the unified theme picker (accent colors + Win95 mode).
// Shared by the Settings hub (`ThemeSelector`) and the Win95 Control Panel so they
// can never drift apart.
export const useThemeSelection = (): ThemeSelection => {
  const { accent, setAccent } = useTheme();
  const { enabled: win95, enable: enableWin95, disable: disableWin95 } = useWin95Mode();

  const activeId = win95 ? WIN95_OPTION_ID : accent;

  const select = (id: string) => {
    if (id === WIN95_OPTION_ID) {
      enableWin95();
    } else {
      if (win95) disableWin95();
      setAccent(id as AccentName);
    }
  };

  return { options: themeOptions, activeId, select };
};
