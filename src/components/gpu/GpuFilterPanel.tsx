import { PriceSlider } from '@/components/gpu/PriceSlider';
import { GPU_MAX_MODELS, GPU_MODELS, GPU_VRAM_OPTIONS } from '@/constants/gpu';
import type { GpuBuying, GpuComputer, GpuCondition, GpuFilters } from '@/types/gpu';
import { fitOf } from '@/utils/gpu';

interface GpuFilterPanelProps {
  filters: GpuFilters;
  computer: GpuComputer;
  onChange: (patch: Partial<GpuFilters>) => void;
}

interface ChoiceProps<T> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

const HEADING_CLASS = 'mb-2 font-medium text-fg';

const chipClass = (active: boolean) =>
  `cursor-pointer rounded-lg border px-2.5 py-1.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50 ${
    active ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface text-fg hover:bg-surface-raised'
  }`;

const Choice = <T extends string | number>({ label, options, value, onChange }: ChoiceProps<T>) => (
  <div role="group" aria-label={label}>
    <h3 className={HEADING_CLASS}>{label}</h3>
    <div className="flex flex-wrap gap-1.5">
      {options.map(option => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={chipClass(option.value === value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  </div>
);

const CONDITIONS: { value: GpuCondition; label: string }[] = [
  { value: 'used', label: 'Used' },
  { value: 'refurbished', label: 'Refurbished' },
  { value: 'any', label: 'Any working' }
];

const BUYING: { value: GpuBuying; label: string }[] = [
  { value: 'any', label: 'All' },
  { value: 'fixed', label: 'Buy It Now' },
  { value: 'auction', label: 'Auction' }
];

export const GpuFilterPanel = ({ filters, computer, onChange }: GpuFilterPanelProps) => {
  const isFull = filters.modelIds.length >= GPU_MAX_MODELS;
  const toggle = (id: string) =>
    onChange({
      modelIds: filters.modelIds.includes(id) ? filters.modelIds.filter(item => item !== id) : [...filters.modelIds, id]
    });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className={HEADING_CLASS}>Price</h3>
        <PriceSlider
          min={filters.minPrice}
          max={filters.maxPrice}
          onChange={(minPrice, maxPrice) => onChange({ minPrice, maxPrice })}
        />
      </div>
      <div role="group" aria-label="Cards">
        <div className="mb-2 flex justify-between gap-2">
          <h3 className="font-medium text-fg">Cards, slowest to fastest</h3>
          {filters.modelIds.length > 0 && (
            <button
              type="button"
              onClick={() => onChange({ modelIds: [] })}
              className="cursor-pointer text-sm text-link hover:underline"
            >
              Clear
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {GPU_MODELS.map(model => {
            const isPicked = filters.modelIds.includes(model.id);
            const wontFit = fitOf(model, model.name, computer).status === 'no';
            return (
              <button
                key={model.id}
                type="button"
                aria-pressed={isPicked}
                disabled={isFull && !isPicked}
                title={wontFit ? 'Won’t work in this computer' : undefined}
                onClick={() => toggle(model.id)}
                className={`${chipClass(isPicked)} ${wontFit ? 'line-through' : ''}`}
              >
                {model.name}
              </button>
            );
          })}
        </div>
        {isFull && <p className="mt-2 text-sm text-muted">{GPU_MAX_MODELS} cards at most.</p>}
      </div>
      <Choice
        label="Memory"
        options={GPU_VRAM_OPTIONS.map(vram => ({ value: vram, label: vram ? `${vram} GB or more` : 'Any' }))}
        value={filters.minVram}
        onChange={minVram => onChange({ minVram })}
      />
      <Choice
        label="Condition"
        options={CONDITIONS}
        value={filters.condition}
        onChange={condition => onChange({ condition })}
      />
      <Choice label="Listing type" options={BUYING} value={filters.buying} onChange={buying => onChange({ buying })} />
      <label className="flex cursor-pointer items-center gap-2 text-fg">
        <input
          type="checkbox"
          checked={filters.returnsOnly}
          onChange={event => onChange({ returnsOnly: event.target.checked })}
          className="size-4 accent-accent"
        />
        Only sellers who accept returns
      </label>
      <label className="flex items-center justify-between gap-3 text-sm text-muted">
        ZIP code, for exact shipping
        <input
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={5}
          value={filters.zip}
          onChange={event => onChange({ zip: event.target.value.replace(/\D/g, '') })}
          className="w-24 rounded-lg border border-line bg-surface-raised px-3 py-2 text-base text-fg focus:border-focus focus:outline-none"
        />
      </label>
    </div>
  );
};
