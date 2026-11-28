import { describe, it, expect } from 'vitest';
import { ACCENTS, ACCENT_NAMES } from '@/constants/accents';
import {
  buildAccentCss,
  buildThemeInitScript,
  effectiveColorMode,
  isThemeMigratedRoute,
  parseThemePreferences,
  planInitialThemeSync,
  resolveAccentTokens,
  resolveColorMode
} from './theme';

describe('resolveColorMode', () => {
  it('uses an explicit choice as-is', () => {
    expect(resolveColorMode('light', false)).toBe('light');
    expect(resolveColorMode('dark', true)).toBe('dark');
  });

  it('follows the system for "system"', () => {
    expect(resolveColorMode('system', true)).toBe('light');
    expect(resolveColorMode('system', false)).toBe('dark');
  });
});

describe('isThemeMigratedRoute', () => {
  const routes = ['/', '/settings', '/zillow'];

  it('matches "/" only on the home page', () => {
    expect(isThemeMigratedRoute('/', routes)).toBe(true);
    expect(isThemeMigratedRoute('/steam', ['/'])).toBe(false);
  });

  it('matches a route and its sub-routes but not lookalikes', () => {
    expect(isThemeMigratedRoute('/settings', routes)).toBe(true);
    expect(isThemeMigratedRoute('/settings/profile', routes)).toBe(true);
    expect(isThemeMigratedRoute('/settingsx', routes)).toBe(false);
    expect(isThemeMigratedRoute('/peapod', routes)).toBe(false);
  });
});

describe('effectiveColorMode', () => {
  it('forces dark on routes that are not migrated', () => {
    expect(effectiveColorMode('light', true, '/peapod', ['/zillow'])).toBe('dark');
  });

  it('applies the preference on migrated routes', () => {
    expect(effectiveColorMode('light', false, '/zillow', ['/zillow'])).toBe('light');
    expect(effectiveColorMode('system', true, '/zillow', ['/zillow'])).toBe('light');
  });
});

describe('parseThemePreferences', () => {
  it('keeps valid values', () => {
    expect(parseThemePreferences({ mode: 'light', accent: 'rose' }, ACCENT_NAMES, 'ocean')).toEqual({
      mode: 'light',
      accent: 'rose'
    });
  });

  it('falls back to system + the default accent', () => {
    expect(parseThemePreferences(null, ACCENT_NAMES, 'ocean')).toEqual({ mode: 'system', accent: 'ocean' });
    expect(parseThemePreferences({ mode: 'sepia', accent: 'chartreuse' }, ACCENT_NAMES, 'ocean')).toEqual({
      mode: 'system',
      accent: 'ocean'
    });
    expect(parseThemePreferences('light', ACCENT_NAMES, 'ocean')).toEqual({ mode: 'system', accent: 'ocean' });
  });
});

describe('resolveAccentTokens', () => {
  it('turns shades into hex values and white into #ffffff', () => {
    const ocean = ACCENTS.find(a => a.name === 'ocean')!;
    expect(resolveAccentTokens(ocean, 'light')).toEqual({
      solid: '#2563eb',
      solidHover: '#1d4ed8',
      on: '#ffffff',
      text: '#1d4ed8'
    });
    expect(resolveAccentTokens(ocean, 'dark').on).toBe('#172554');
  });
});

describe('buildAccentCss', () => {
  const css = buildAccentCss(ACCENTS, 'ocean');

  it('emits one rule per accent and makes the default the :root fallback', () => {
    expect(css.split('\n')).toHaveLength(ACCENTS.length);
    expect(css).toContain(":root,html[data-accent='ocean']{");
    expect(css).toContain("html[data-accent='amber']{");
    expect(css).not.toContain(":root,html[data-accent='amber']");
  });

  it('includes the scale and per-mode tokens', () => {
    expect(css).toContain('--accent-600:#2563eb');
    expect(css).toContain('--accent-light-solid:#2563eb');
    expect(css).toContain('--accent-dark-on:#172554');
  });
});

describe('buildThemeInitScript', () => {
  const script = buildThemeInitScript({
    storageKey: 'themePrefs',
    accentNames: ACCENT_NAMES,
    defaultAccent: 'ocean',
    migratedRoutes: ['/', '/zillow']
  });

  const run = (stored: unknown, pathname: string, systemLight: boolean) => {
    const attributes: Record<string, string> = {};
    const storage: Record<string, string> = stored === undefined ? {} : { themePrefs: JSON.stringify(stored) };
    const fn = new Function('document', 'localStorage', 'location', 'window', script);
    fn(
      { documentElement: { setAttribute: (k: string, v: string) => (attributes[k] = v) } },
      { getItem: (k: string) => storage[k] ?? null },
      { pathname },
      { matchMedia: () => ({ matches: systemLight }) }
    );
    return attributes;
  };

  it('applies stored preferences on migrated routes', () => {
    expect(run({ mode: 'light', accent: 'rose' }, '/zillow', false)).toEqual({
      'data-color-mode': 'light',
      'data-accent': 'rose'
    });
  });

  it('follows the system when nothing is stored', () => {
    expect(run(undefined, '/', true)).toEqual({ 'data-color-mode': 'light', 'data-accent': 'ocean' });
  });

  it('forces dark on unmigrated routes but keeps the accent', () => {
    expect(run({ mode: 'light', accent: 'teal' }, '/peapod', true)).toEqual({
      'data-color-mode': 'dark',
      'data-accent': 'teal'
    });
  });

  it('ignores invalid stored values', () => {
    expect(run({ mode: 'neon', accent: 'plaid' }, '/zillow', false)).toEqual({
      'data-color-mode': 'dark',
      'data-accent': 'ocean'
    });
  });
});

describe('planInitialThemeSync', () => {
  const local = { mode: 'light' as const, accent: 'rose' as const };

  it('seeds an account that has no theme from this browser', () => {
    expect(planInitialThemeSync(local, null)).toEqual({ apply: null, push: local });
  });

  it('applies the account theme when it differs', () => {
    const remote = { mode: 'dark' as const, accent: 'teal' as const };
    expect(planInitialThemeSync(local, remote)).toEqual({ apply: remote, push: null });
  });

  it('does nothing when both already match', () => {
    expect(planInitialThemeSync(local, { ...local })).toEqual({ apply: null, push: null });
  });
});
