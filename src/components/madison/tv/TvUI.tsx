import type { ReactNode } from 'react';

interface ChipProps {
  selected?: boolean;
  onClick: () => void;
  children: ReactNode;
}

export const Chip = ({ selected = false, onClick, children }: ChipProps) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onClick}
    className={`min-h-11 cursor-pointer rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
      selected ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface text-fg hover:bg-surface-raised'
    }`}
  >
    {children}
  </button>
);

interface SliderProps {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}

export const Slider = ({ label, value, display, min, max, step = 1, onChange }: SliderProps) => (
  <label className="block text-sm font-medium text-fg">
    <span className="flex justify-between gap-3">
      {label}
      <span className="text-link">{display}</span>
    </span>
    <input
      type="range"
      aria-valuetext={display}
      value={value}
      min={min}
      max={max}
      step={step}
      onChange={event => onChange(Number(event.target.value))}
      className="mt-1 h-8 w-full cursor-pointer accent-accent"
    />
  </label>
);

interface TvProsConsProps {
  pros: string[];
  cons: string[];
}

export const TvProsCons = ({ pros, cons }: TvProsConsProps) => (
  <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
    {[
      { title: 'Pros', sign: '+', tone: 'text-success', points: pros },
      { title: 'Cons', sign: '−', tone: 'text-danger', points: cons }
    ].map(({ title, sign, tone, points }) => (
      <ul key={title} aria-label={title} className="flex flex-col gap-1.5 text-sm text-fg">
        {points.map(point => (
          <li key={point} className="flex gap-2">
            <span aria-hidden className={`shrink-0 font-bold ${tone}`}>
              {sign}
            </span>
            {point}
          </li>
        ))}
      </ul>
    ))}
  </div>
);
