'use client';

import { CHOICE_BG, CHOICE_TEXT } from '@/components/brain-trust/choiceStyles';

export const SETUP_PANEL =
  'rounded-3xl border-2 border-bt-line/70 bg-bt-navy/80 p-5 shadow-[0_0_24px_color-mix(in_srgb,var(--color-bt-line)_18%,transparent)] backdrop-blur';
export const SETUP_TITLE = 'font-oswald text-sm font-bold tracking-[0.2em] text-bt-gold uppercase';
const IDLE_TILE = 'bg-bt-night/60 text-bt-mist hover:text-bt-cream';

export const tileClass = (on: boolean, colour: number) =>
  on ? `${CHOICE_BG[colour % 4]} ${CHOICE_TEXT[colour % 4]} ring-4 ring-bt-cream` : IDLE_TILE;

interface StepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}

export const Stepper = ({ label, value, min, max, step = 1, unit, onChange }: StepperProps) => {
  const button = 'size-10 cursor-pointer rounded-full bg-bt-panel text-2xl font-bold text-bt-cream transition active:scale-90 disabled:cursor-default disabled:opacity-40';
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl bg-bt-night/60 px-3 py-4">
      <span className="text-sm font-semibold text-bt-mist">{label}</span>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`Fewer: ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))} className={button}>
          −
        </button>
        <span className="w-16 text-center font-oswald text-5xl font-bold text-bt-cream tabular-nums" aria-live="polite">
          {value}
          {unit && <span className="text-xl text-bt-mist">{unit}</span>}
        </span>
        <button type="button" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))} className={button}>
          +
        </button>
      </div>
    </div>
  );
};

interface TilesProps<T extends string> {
  label: string;
  // `colour` is for options whose order would give a misleading one.
  options: { value: T; label: string; hint?: string; colour?: number }[];
  value: T;
  onChange: (value: T) => void;
}

export const Tiles = <T extends string>({ label, options, value, onChange }: TilesProps<T>) => (
  <div role="group" aria-label={label} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(options.length, 4)}, minmax(0, 1fr))` }}>
    {options.map((option, i) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className={`flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-2xl px-2 py-2 text-center font-oswald text-lg font-bold transition active:scale-95 ${tileClass(option.value === value, option.colour ?? i)}`}
      >
        {option.label}
        {option.hint && <span className="font-sans text-xs font-medium opacity-80">{option.hint}</span>}
      </button>
    ))}
  </div>
);

interface ToggleProps {
  label: string;
  hint: string;
  on: boolean;
  onChange: (on: boolean) => void;
}

export const Toggle = ({ label, hint, on, onChange }: ToggleProps) => (
  <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full cursor-pointer items-center gap-4 rounded-2xl bg-bt-night/60 px-4 py-3 text-left">
    <span className={`relative h-8 w-14 shrink-0 rounded-full transition ${on ? 'bg-bt-teal' : 'bg-bt-panel'}`}>
      <span className={`absolute top-1 size-6 rounded-full bg-bt-cream transition-all ${on ? 'left-7' : 'left-1'}`} />
    </span>
    <span className="flex flex-col">
      <span className="font-semibold text-bt-cream">{label}</span>
      <span className="text-sm text-bt-mist">{hint}</span>
    </span>
  </button>
);
