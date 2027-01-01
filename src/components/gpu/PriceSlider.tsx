import { GPU_PRICE } from '@/constants/gpu';
import { formatDollars } from '@/utils/gpu';

interface PriceSliderProps {
  min: number;
  max: number;
  onChange: (min: number, max: number) => void;
}

const THUMB_CLASS =
  'pointer-events-none absolute inset-0 h-8 w-full cursor-pointer appearance-none bg-transparent focus:outline-none [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-surface [&::-moz-range-thumb]:bg-accent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-surface [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:shadow-md focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-focus';

const percent = (price: number) => ((price - GPU_PRICE.min) / (GPU_PRICE.max - GPU_PRICE.min)) * 100;

export const PriceSlider = ({ min, max, onChange }: PriceSliderProps) => {
  const thumbs = [
    { label: 'Lowest price', value: min, set: (value: number) => onChange(Math.min(value, max - GPU_PRICE.step), max) },
    { label: 'Highest price', value: max, set: (value: number) => onChange(min, Math.max(value, min + GPU_PRICE.step)) }
  ];
  return (
    <div>
      <p className="font-oswald text-2xl text-fg tabular-nums">
        {formatDollars(min)} – {formatDollars(max)}
      </p>
      <div className="relative mt-1 h-8">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-line" />
        <div
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-accent"
          style={{ left: `${percent(min)}%`, right: `${100 - percent(max)}%` }}
        />
        {thumbs.map(({ label, value, set }) => (
          <input
            key={label}
            type="range"
            aria-label={label}
            aria-valuetext={formatDollars(value)}
            min={GPU_PRICE.min}
            max={GPU_PRICE.max}
            step={GPU_PRICE.step}
            value={value}
            onChange={event => set(Number(event.target.value))}
            className={THUMB_CLASS}
          />
        ))}
      </div>
      <p className="text-sm text-muted">Includes shipping when eBay lists it.</p>
    </div>
  );
};
