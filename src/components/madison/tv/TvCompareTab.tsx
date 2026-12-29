import { TvThumb } from '@/components/madison/tv/TvSet';
import { Chip } from '@/components/madison/tv/TvUI';
import { MADISON_TVS, MAX_COMPARE, TV_BRAND_RELIABILITY, TV_DIMMING_LABELS } from '@/constants/madisonTv';
import type { MadisonTv, TvShowroomState, TvWeights } from '@/types/madisonTv';
import { formatTvPrice, matchScore, storePrice, tvName } from '@/utils/madisonTv';

interface CompareRow {
  label: string;
  text: (tv: MadisonTv) => string;
  // Higher is better; rows without it have no winner
  rank?: (tv: MadisonTv) => number;
}

const compareRowsFor = (weights: TvWeights): CompareRow[] => [
  {
    label: 'Best store price',
    text: tv => {
      const price = storePrice(tv);
      return price === null ? 'Unavailable' : formatTvPrice(price);
    },
    rank: tv => -(storePrice(tv) ?? Infinity)
  },
  {
    label: 'Amazon tracker',
    text: tv => (tv.amazon ? `${formatTvPrice(tv.amazon.price)}, ${tv.amazon.checked}` : 'No recent price')
  },
  { label: 'Refresh rate', text: tv => `${tv.hz}Hz`, rank: tv => tv.hz },
  { label: 'Panel', text: tv => tv.panel },
  { label: 'Dimming', text: tv => TV_DIMMING_LABELS[tv.dimming], rank: tv => tv.dimming },
  { label: 'HDMI 2.1 ports', text: tv => tv.hdmi21 },
  { label: 'Dolby Vision', text: tv => tv.dolbyVision, rank: tv => Number(tv.dolbyVision === 'Yes') },
  {
    label: 'Brand reliability',
    text: tv => `${TV_BRAND_RELIABILITY[tv.brand]}/100`,
    rank: tv => TV_BRAND_RELIABILITY[tv.brand]
  },
  {
    label: 'Five-year coverage',
    text: tv => (tv.costco ? 'Included at Costco' : 'Extra cost'),
    rank: tv => Number(Boolean(tv.costco))
  },
  { label: 'Smart system', text: tv => tv.os },
  { label: 'Your match score', text: tv => String(matchScore(tv, weights)), rank: tv => matchScore(tv, weights) }
];

interface TvCompareTabProps {
  state: TvShowroomState;
  onCompare: (id: string) => void;
}

export const TvCompareTab = ({ state, onCompare }: TvCompareTabProps) => {
  const tvs = state.compare.flatMap(id => MADISON_TVS.find(tv => tv.id === id) ?? []);

  return (
    <>
      <h2 className="font-oswald text-3xl text-fg">Side by side</h2>
      <p className="mt-1 mb-4 text-muted">Choose up to {MAX_COMPARE}. The best value in each row is highlighted.</p>
      <div role="group" aria-label="TVs to compare" className="flex flex-wrap gap-2">
        {MADISON_TVS.map(tv => (
          <Chip key={tv.id} selected={state.compare.includes(tv.id)} onClick={() => onCompare(tv.id)}>
            {tvName(tv)}
          </Chip>
        ))}
      </div>

      {tvs.length > 0 && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-2xl table-fixed text-left text-sm">
            <thead>
              <tr className="align-bottom">
                <th className="w-36" />
                {tvs.map(tv => (
                  <th key={tv.id} scope="col" className="p-3 font-semibold text-fg">
                    <TvThumb tv={tv} night={state.night} className="mb-3 w-full drop-shadow-lg" />
                    {tv.size}&quot; {tv.brand} {tv.model}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {compareRowsFor(state.weights).map(({ label, text, rank }) => {
                const ranks = rank ? tvs.map(rank) : [];
                const top = Math.max(...ranks);
                const hasWinner = ranks.some(value => value !== top);
                return (
                  <tr key={label} className="border-t border-line align-top">
                    <th scope="row" className="py-3 pr-3 font-medium text-muted">
                      {label}
                    </th>
                    {tvs.map((tv, i) => (
                      <td
                        key={tv.id}
                        className={`p-3 ${hasWinner && ranks[i] === top ? 'font-semibold text-link' : 'text-fg'}`}
                      >
                        {text(tv)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};
