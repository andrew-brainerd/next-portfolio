'use client';

import { ACCENTS } from '@/constants/accents';
import { resolveAccentTokens } from '@/utils/theme';
import { COLOR_MODE_OPTIONS } from '@/constants/colorModes';
import { useTheme } from 'hooks/useTheme';
import { useWin95Mode } from 'hooks/useWin95Mode';

export const AppearanceSettings = () => {
  const { mode, accent, resolvedMode, setMode, setAccent } = useTheme();
  const { enabled: win95, enable: enableWin95, disable: disableWin95 } = useWin95Mode();

  return (
    <section>
      <h2 className="mb-1 text-xl font-semibold text-fg">Appearance</h2>
      <p className="mb-6 text-sm text-muted">Choose light or dark, and the color used for buttons, links and highlights.</p>

      <h3 className="mb-2 text-sm font-medium text-fg" id="color-mode-label">
        Mode
      </h3>
      <div
        role="radiogroup"
        aria-labelledby="color-mode-label"
        className="mb-8 inline-flex rounded-lg border border-line bg-surface p-1"
      >
        {COLOR_MODE_OPTIONS.map(({ value, label, Icon }) => {
          const selected = mode === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setMode(value)}
              className={`flex cursor-pointer items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                selected ? 'bg-accent text-on-accent' : 'text-muted hover:bg-surface-raised hover:text-fg'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      <h3 className="mb-3 text-sm font-medium text-fg" id="accent-label">
        Accent color
      </h3>
      <div role="radiogroup" aria-labelledby="accent-label" className="mb-8 grid grid-cols-4 gap-4 sm:grid-cols-8">
        {ACCENTS.map(option => {
          const selected = accent === option.name;
          const tokens = resolveAccentTokens(option, resolvedMode);
          return (
            <button
              key={option.name}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={option.label}
              onClick={() => setAccent(option.name)}
              className="group flex cursor-pointer flex-col items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
            >
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full transition-transform group-hover:scale-110 ${
                  selected ? 'ring-2 ring-fg ring-offset-2 ring-offset-canvas' : ''
                }`}
                style={{ backgroundColor: tokens.solid }}
              >
                {selected && (
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={tokens.on}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                )}
              </span>
              <span className={`text-xs ${selected ? 'font-semibold text-fg' : 'text-muted'}`}>{option.label}</span>
            </button>
          );
        })}
      </div>

      <h3 className="mb-3 text-sm font-medium text-fg">Preview</h3>
      <div className="mb-10 rounded-xl border border-line bg-surface p-5 shadow-sm">
        <div className="mb-1 flex items-center gap-2">
          <p className="font-semibold text-fg">Saturday game night</p>
          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-link">Selected</span>
        </div>
        <p className="mb-4 text-sm text-muted">
          Surfaces stay neutral; your accent shows up on buttons and{' '}
          <span className="font-medium text-link underline">links</span>.
        </p>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-on-accent">Primary button</span>
          <span className="rounded-lg border border-line bg-surface-raised px-4 py-2 text-sm font-medium text-fg">
            Secondary
          </span>
        </div>
      </div>

      <div className="flex items-start justify-between gap-6 rounded-xl border border-line bg-surface p-5">
        <div>
          <p className="font-medium text-fg" id="win95-label">
            Windows 95 mode
          </p>
          <p className="text-sm text-muted">Wrap the whole site in a Windows 95 desktop. Mode and accent are paused.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={win95}
          aria-labelledby="win95-label"
          onClick={() => (win95 ? disableWin95() : enableWin95())}
          className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
            win95 ? 'bg-accent' : 'bg-line'
          }`}
        >
          <span
            className={`absolute left-0 top-0.5 h-5 w-5 rounded-full bg-surface shadow transition-transform ${
              win95 ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>
    </section>
  );
};
