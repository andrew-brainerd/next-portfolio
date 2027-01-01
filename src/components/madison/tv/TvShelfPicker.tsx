import { FreeSyncBadge } from '@/components/madison/tv/FreeSyncBadge';
import { TvThumb } from '@/components/madison/tv/TvSet';
import { MADISON_TVS, MAX_WEIGHT, TV_PRIORITIES, TV_SHELVES, TV_TIERS } from '@/constants/madisonTv';
import type { TvPick, TvPriority, TvShowroomState } from '@/types/madisonTv';
import { amazonIsLower, formatTvPrice, rankTvs, topPicks } from '@/utils/madisonTv';

const PRIORITY_KEYS = Object.keys(TV_PRIORITIES) as TvPriority[];
const WEIGHT_LABELS = ['Ignore', 'A little', 'Matters', 'Must have'] as const;
const PIPS = Array.from({ length: MAX_WEIGHT }, (_, i) => i + 1);

interface PickCardProps {
  pick: TvPick;
  rank: number;
  night: boolean;
  selected: boolean;
  comparing: boolean;
  onSelect: () => void;
  onCompare: () => void;
}

const PickCard = ({
  pick: { tv, score, price, store },
  rank,
  night,
  selected,
  comparing,
  onSelect,
  onCompare
}: PickCardProps) => (
  <li
    className={`relative shrink-0 overflow-hidden rounded-2xl border-2 bg-surface transition-colors ${
      selected ? 'border-accent' : 'border-line hover:border-fg/30'
    }`}
  >
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className="grid w-full cursor-pointer grid-cols-[42%_minmax(0,1fr)] items-center text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset"
    >
      <span className="flex h-full items-center bg-surface-raised p-2">
        <TvThumb tv={tv} night={night} className="w-full drop-shadow-lg" />
      </span>
      <span className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 p-3 pr-12">
        <span className="font-oswald text-4xl leading-none text-link">{price === null ? '–' : rank}</span>
        <span>
          <span className="block font-semibold text-fg">
            {tv.brand} {tv.model}
          </span>
          <span className="block text-sm text-muted">
            {tv.size}&quot; · {tv.hz}Hz · match {score}
          </span>
          <FreeSyncBadge tv={tv} compact className="my-1.5" />
          <span className="mt-1 block font-oswald text-xl text-fg">
            {price === null ? 'Unavailable' : formatTvPrice(price)}
          </span>
          <span className="block text-xs text-muted">{store}</span>
          {tv.amazon && amazonIsLower(tv) && price !== tv.amazon.price && (
            <span className="mt-1 block text-xs text-success">
              Amazon was {formatTvPrice(tv.amazon.price)} on {tv.amazon.checked}
            </span>
          )}
        </span>
      </span>
    </button>
    <button
      type="button"
      aria-pressed={comparing}
      aria-label={`Compare ${tv.brand} ${tv.model}`}
      onClick={onCompare}
      className={`absolute right-1.5 bottom-1.5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
        comparing ? 'bg-accent text-on-accent' : 'bg-surface-raised text-muted hover:text-fg'
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="h-5 w-5"
      >
        {comparing ? <path d="m5 12 5 5 9-10" /> : <path d="M8 4 4 8l4 4M4 8h16M16 12l4 4-4 4M20 16H4" />}
      </svg>
    </button>
  </li>
);

interface TvShelfPickerProps {
  state: TvShowroomState;
  onChange: (change: Partial<TvShowroomState>) => void;
  onShow: (id: string) => void;
  onCompare: (id: string) => void;
}

export const TvShelfPicker = ({ state, onChange, onShow, onCompare }: TvShelfPickerProps) => {
  const { shelf, weights } = state;
  const picks = shelf === 'all' ? rankTvs(MADISON_TVS, weights) : topPicks(MADISON_TVS, weights, shelf);

  return (
    <section
      aria-label="Top picks"
      className="flex min-h-0 flex-col gap-4 px-4 py-5 sm:px-6 lg:absolute lg:inset-0 lg:p-0"
    >
      <div role="group" aria-label="Budget" className="flex shrink-0 flex-wrap gap-x-4 gap-y-1">
        {TV_SHELVES.map(key => (
          <button
            key={key}
            type="button"
            aria-pressed={shelf === key}
            onClick={() => onChange({ shelf: key })}
            className={`min-h-11 shrink-0 cursor-pointer border-b-4 font-oswald text-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
              shelf === key ? 'border-accent text-fg' : 'border-transparent text-subtle hover:text-fg'
            }`}
          >
            {key === 'all' ? `All ${MADISON_TVS.length}` : TV_TIERS[key].label}
          </button>
        ))}
      </div>

      <ol key={shelf} className="flex max-h-[34rem] min-h-0 flex-col gap-3 overflow-y-auto lg:max-h-none lg:flex-1">
        {picks.map((pick, index) => (
          <PickCard
            key={pick.tv.id}
            pick={pick}
            rank={index + 1}
            night={state.night}
            selected={state.tvId === pick.tv.id}
            comparing={state.compare.includes(pick.tv.id)}
            onSelect={() => onShow(pick.tv.id)}
            onCompare={() => onCompare(pick.tv.id)}
          />
        ))}
      </ol>
    </section>
  );
};

interface TvPrioritiesProps {
  weights: TvShowroomState['weights'];
  onChange: (change: Partial<TvShowroomState>) => void;
}

export const TvPriorities = ({ weights, onChange }: TvPrioritiesProps) => (
  <div className="flex flex-wrap items-center gap-2">
    <p className="mr-2 text-sm text-muted">Tap to change what counts:</p>
    {PRIORITY_KEYS.map(key => (
      <button
        key={key}
        type="button"
        aria-label={`${TV_PRIORITIES[key]}: ${WEIGHT_LABELS[weights[key]]}`}
        title={WEIGHT_LABELS[weights[key]]}
        onClick={() => onChange({ weights: { ...weights, [key]: (weights[key] + 1) % (MAX_WEIGHT + 1) } })}
        className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-line bg-surface px-4 text-sm font-medium transition-colors hover:bg-surface-raised focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
          weights[key] === 0 ? 'text-subtle' : 'text-fg'
        }`}
      >
        {TV_PRIORITIES[key]}
        <span className="flex gap-1">
          {PIPS.map(pip => (
            <span key={pip} className={`h-2 w-2 rounded-full ${pip <= weights[key] ? 'bg-accent' : 'bg-line'}`} />
          ))}
        </span>
      </button>
    ))}
  </div>
);
