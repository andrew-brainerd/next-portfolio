import type {
  AccentDefinition,
  AccentModeTokens,
  AccentName,
  ColorMode,
  ColorModePreference,
  ThemePreferences
} from '@/types/theme';

export const ACCENT_SOFT_MIX = { light: 14, dark: 22 } as const;

const MODE_PREFERENCES: ColorModePreference[] = ['system', 'light', 'dark'];

export const resolveColorMode = (preference: ColorModePreference, systemPrefersLight: boolean): ColorMode => {
  if (preference === 'light' || preference === 'dark') return preference;
  return systemPrefersLight ? 'light' : 'dark';
};

// '/' only matches the home page; any other entry matches itself and its sub-routes
export const isThemeMigratedRoute = (pathname: string, migratedRoutes: readonly string[]): boolean =>
  migratedRoutes.some(route =>
    route === '/' ? pathname === '/' : pathname === route || pathname.startsWith(`${route}/`)
  );

// Routes not migrated to the token system yet stay dark so their hard-coded colors keep working
export const effectiveColorMode = (
  preference: ColorModePreference,
  systemPrefersLight: boolean,
  pathname: string,
  migratedRoutes: readonly string[]
): ColorMode =>
  isThemeMigratedRoute(pathname, migratedRoutes) ? resolveColorMode(preference, systemPrefersLight) : 'dark';

export const parseThemePreferences = (
  raw: unknown,
  accentNames: readonly AccentName[],
  defaultAccent: AccentName
): ThemePreferences => {
  const value = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof ThemePreferences, unknown>>;
  const mode = MODE_PREFERENCES.includes(value.mode as ColorModePreference)
    ? (value.mode as ColorModePreference)
    : 'system';
  const accent = accentNames.includes(value.accent as AccentName) ? (value.accent as AccentName) : defaultAccent;
  return { mode, accent };
};

export const resolveAccentTokens = (
  accent: AccentDefinition,
  mode: ColorMode
): { solid: string; solidHover: string; on: string; text: string } => {
  const tokens: AccentModeTokens = accent[mode];
  return {
    solid: accent.scale[tokens.solid],
    solidHover: accent.scale[tokens.solidHover],
    on: tokens.on === 'white' ? '#ffffff' : accent.scale[tokens.on],
    text: accent.scale[tokens.text]
  };
};

const accentDeclarations = (accent: AccentDefinition): string => {
  const scale = Object.entries(accent.scale).map(([shade, hex]) => `--accent-${shade}:${hex}`);
  const perMode = (['light', 'dark'] as const).flatMap(mode => {
    const tokens = resolveAccentTokens(accent, mode);
    return [
      `--accent-${mode}-solid:${tokens.solid}`,
      `--accent-${mode}-solid-hover:${tokens.solidHover}`,
      `--accent-${mode}-on:${tokens.on}`,
      `--accent-${mode}-text:${tokens.text}`
    ];
  });
  return [...scale, ...perMode].join(';');
};

// Per-accent custom properties; styles/index.css maps them onto the semantic tokens for the active color mode
export const buildAccentCss = (accents: readonly AccentDefinition[], defaultAccent: AccentName): string =>
  accents
    .map(accent => {
      const selector =
        accent.name === defaultAccent ? `:root,html[data-accent='${accent.name}']` : `html[data-accent='${accent.name}']`;
      return `${selector}{${accentDeclarations(accent)}}`;
    })
    .join('\n');

interface ThemeInitScriptOptions {
  storageKey: string;
  accentNames: readonly AccentName[];
  defaultAccent: AccentName;
  migratedRoutes: readonly string[];
}

// Runs in <head> before first paint. Must mirror parseThemePreferences + effectiveColorMode.
export const buildThemeInitScript = ({
  storageKey,
  accentNames,
  defaultAccent,
  migratedRoutes
}: ThemeInitScriptOptions): string => `(function(){try{
var d=document.documentElement,p={};
try{p=JSON.parse(localStorage.getItem(${JSON.stringify(storageKey)}))||{};}catch(e){}
var accents=${JSON.stringify(accentNames)},routes=${JSON.stringify(migratedRoutes)};
var accent=accents.indexOf(p.accent)>-1?p.accent:${JSON.stringify(defaultAccent)};
var mode=p.mode==='light'||p.mode==='dark'?p.mode:(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');
var path=location.pathname;
var migrated=routes.some(function(r){return r==='/'?path==='/':path===r||path.indexOf(r+'/')===0;});
d.setAttribute('data-color-mode',migrated?mode:'dark');
d.setAttribute('data-accent',accent);
if(localStorage.getItem('win95Mode')==='1')d.setAttribute('data-mode','win95');
}catch(e){}})();`;

export const sameThemePreferences = (a: ThemePreferences, b: ThemePreferences): boolean =>
  a.mode === b.mode && a.accent === b.accent;

// On sign-in: an account that already has a theme wins (it follows the user across devices); otherwise the account is
// seeded from this browser
export const planInitialThemeSync = (
  local: ThemePreferences,
  remote: ThemePreferences | null
): { apply: ThemePreferences | null; push: ThemePreferences | null } => {
  if (!remote) return { apply: null, push: local };
  return { apply: sameThemePreferences(local, remote) ? null : remote, push: null };
};
