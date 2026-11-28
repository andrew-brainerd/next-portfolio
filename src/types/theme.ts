import type { ComponentType, SVGAttributes } from 'react';

export type ColorModePreference = 'system' | 'light' | 'dark';

export type ColorMode = 'light' | 'dark';

export type AccentName = 'ocean' | 'lavender' | 'emerald' | 'rose' | 'amber' | 'teal' | 'indigo' | 'slate';

export type AccentShade = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950;

export interface AccentModeTokens {
  solid: AccentShade;
  solidHover: AccentShade;
  // Text/icons on the solid accent: white, or a dark shade of the accent itself
  on: 'white' | AccentShade;
  // Accent-colored text and links on the page background and surfaces
  text: AccentShade;
}

export interface AccentDefinition {
  name: AccentName;
  label: string;
  scale: Record<AccentShade, string>;
  light: AccentModeTokens;
  dark: AccentModeTokens;
}

export interface ThemePreferences {
  mode: ColorModePreference;
  accent: AccentName;
}

// brainerd-api GET/PUT /user/preferences; values are validated client-side with parseThemePreferences
export interface UserPreferencesResponse {
  siteTheme?: { mode: string; accent: string };
}

export interface ColorModeOption {
  value: ColorModePreference;
  label: string;
  Icon: ComponentType<SVGAttributes<SVGElement>>;
}
