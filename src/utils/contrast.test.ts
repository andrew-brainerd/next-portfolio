import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { ACCENTS } from '@/constants/accents';
import { VIEWPORT_THEME_COLOR } from '@/constants/themeColor';
import type { ColorMode } from '@/types/theme';
import { contrastRatio, mixHex, relativeLuminance } from './contrast';
import { ACCENT_SOFT_MIX, resolveAccentTokens } from './theme';

const AA_TEXT = 4.5;
const AA_UI = 3;

const css = readFileSync(join(__dirname, '../styles/index.css'), 'utf8');

const tokenIn = (block: string, token: string): string => {
  const match = block.match(new RegExp(`--color-${token}:\\s*(#[0-9a-f]{6})`, 'i'));
  if (!match) throw new Error(`--color-${token} not found`);
  return match[1];
};

const blockFor = (mode: ColorMode): string => {
  if (mode === 'dark') return css.slice(css.indexOf('@theme'));
  const start = css.indexOf("html[data-color-mode='light']");
  return css.slice(start, css.indexOf('}', start));
};

const neutrals = (mode: ColorMode) => {
  const block = blockFor(mode);
  return {
    canvas: tokenIn(block, 'canvas'),
    surface: tokenIn(block, 'surface'),
    raised: tokenIn(block, 'surface-raised'),
    fg: tokenIn(block, 'fg'),
    muted: tokenIn(block, 'muted'),
    subtle: tokenIn(block, 'subtle'),
    success: tokenIn(block, 'success'),
    danger: tokenIn(block, 'danger'),
    warning: tokenIn(block, 'warning')
  };
};

describe('contrast helpers', () => {
  it('matches known WCAG values', () => {
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1);
    expect(relativeLuminance('#000000')).toBeCloseTo(0);
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21);
    expect(contrastRatio('#2563eb', '#ffffff')).toBeCloseTo(5.17, 1);
  });

  it('is symmetric', () => {
    expect(contrastRatio('#123456', '#fedcba')).toBeCloseTo(contrastRatio('#fedcba', '#123456'));
  });

  it('mixes like CSS color-mix in srgb', () => {
    expect(mixHex('#ffffff', '#000000', 50)).toBe('#808080');
    expect(mixHex('#ff0000', '#0000ff', 100)).toBe('#ff0000');
    expect(mixHex('#fff', '#000', 0)).toBe('#000000');
  });
});

describe('browser theme color', () => {
  it('matches the canvas color in each mode', () => {
    expect(VIEWPORT_THEME_COLOR).toEqual([
      { media: '(prefers-color-scheme: light)', color: neutrals('light').canvas },
      { media: '(prefers-color-scheme: dark)', color: neutrals('dark').canvas }
    ]);
  });
});

describe('theme tokens meet WCAG AA', () => {
  it('soft-tint percentages match index.css', () => {
    expect(css).toContain(`var(--accent-500) ${ACCENT_SOFT_MIX.light}%`);
    expect(css).toContain(`var(--accent-400) ${ACCENT_SOFT_MIX.dark}%`);
  });

  for (const mode of ['light', 'dark'] as const) {
    describe(`${mode} neutrals`, () => {
      const n = neutrals(mode);
      for (const background of ['canvas', 'surface', 'raised'] as const) {
        it(`fg, muted and subtle text are readable on ${background}`, () => {
          expect(contrastRatio(n.fg, n[background])).toBeGreaterThanOrEqual(AA_TEXT);
          expect(contrastRatio(n.muted, n[background])).toBeGreaterThanOrEqual(AA_TEXT);
          expect(contrastRatio(n.subtle, n.surface)).toBeGreaterThanOrEqual(AA_TEXT);
        });

        it(`status text is readable on ${background}`, () => {
          expect(contrastRatio(n.success, n[background])).toBeGreaterThanOrEqual(AA_TEXT);
          expect(contrastRatio(n.danger, n[background])).toBeGreaterThanOrEqual(AA_TEXT);
          expect(contrastRatio(n.warning, n[background])).toBeGreaterThanOrEqual(AA_TEXT);
        });
      }
    });

    for (const accent of ACCENTS) {
      describe(`${accent.label} in ${mode} mode`, () => {
        const n = neutrals(mode);
        const tokens = resolveAccentTokens(accent, mode);
        const soft = mixHex(accent.scale[mode === 'light' ? 500 : 400], n.surface, ACCENT_SOFT_MIX[mode]);

        it('text on the solid accent is readable', () => {
          expect(contrastRatio(tokens.on, tokens.solid)).toBeGreaterThanOrEqual(AA_TEXT);
          expect(contrastRatio(tokens.on, tokens.solidHover)).toBeGreaterThanOrEqual(AA_TEXT);
        });

        it('the solid accent stands out from surfaces', () => {
          expect(contrastRatio(tokens.solid, n.surface)).toBeGreaterThanOrEqual(AA_UI);
          expect(contrastRatio(tokens.solid, n.canvas)).toBeGreaterThanOrEqual(AA_UI);
        });

        it('links are readable on canvas, surface and the soft tint', () => {
          expect(contrastRatio(tokens.text, n.canvas)).toBeGreaterThanOrEqual(AA_TEXT);
          expect(contrastRatio(tokens.text, n.surface)).toBeGreaterThanOrEqual(AA_TEXT);
          expect(contrastRatio(tokens.text, soft)).toBeGreaterThanOrEqual(AA_TEXT);
        });
      });
    }
  }
});
