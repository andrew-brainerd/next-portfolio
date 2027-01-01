import { FreeSyncBadge } from '@/components/madison/tv/FreeSyncBadge';
import { TvThumb } from '@/components/madison/tv/TvSet';
import { TV_BRAND_RELIABILITY, TV_DIMMING_LABELS } from '@/constants/madisonTv';
import type { AnyTv, TvWeights } from '@/types/madisonTv';
import { formatTvPrice, hasCoverage, matchScore, storePrice, tvBuyLinks, tvName } from '@/utils/madisonTv';

interface CompareRow {
  label: string;
  text: (tv: AnyTv) => string;
  // Higher is better; rows without it have no winner
  rank?: (tv: AnyTv) => number;
}

const NOT_RANKED = -Infinity;

const compareRowsFor = (weights: TvWeights): CompareRow[] => [
  {
    label: 'Best store price',
    text: tv => {
      if ('owned' in tv) return 'You own it';
      const price = storePrice(tv);
      return price === null ? 'Unavailable' : formatTvPrice(price);
    },
    rank: tv => ('owned' in tv ? NOT_RANKED : -(storePrice(tv) ?? Infinity))
  },
  {
    label: 'Amazon tracker',
    text: tv =>
      'owned' in tv ? '–' : tv.amazon ? `${formatTvPrice(tv.amazon.price)}, ${tv.amazon.checked}` : 'No recent price'
  },
  { label: 'Refresh rate', text: tv => `${tv.hz}Hz`, rank: tv => tv.hz },
  { label: 'Panel', text: tv => tv.panel },
  { label: 'Dimming', text: tv => TV_DIMMING_LABELS[tv.dimming], rank: tv => tv.dimming },
  { label: 'HDMI 2.1 ports', text: tv => tv.hdmi21 },
  { label: 'Dolby Vision', text: tv => tv.dolbyVision, rank: tv => Number(tv.dolbyVision === 'Yes') },
  {
    label: 'Brand reliability',
    text: tv => ('owned' in tv ? 'Not in our source' : `${TV_BRAND_RELIABILITY[tv.brand]}/100`),
    rank: tv => ('owned' in tv ? NOT_RANKED : TV_BRAND_RELIABILITY[tv.brand])
  },
  {
    label: 'Five-year coverage',
    text: tv => ('owned' in tv ? '–' : hasCoverage(tv) ? 'Included at Costco' : 'Extra cost'),
    rank: tv => Number(hasCoverage(tv))
  },
  { label: 'Smart system', text: tv => tv.os },
  {
    label: 'Your match score',
    text: tv => ('owned' in tv ? '–' : String(matchScore(tv, weights))),
    rank: tv => ('owned' in tv ? NOT_RANKED : matchScore(tv, weights))
  }
];

interface TvCompareTableProps {
  tvs: AnyTv[];
  weights: TvWeights;
  night: boolean;
}

export const TvCompareTable = ({ tvs, weights, night }: TvCompareTableProps) => (
  <div className="overflow-x-auto">
    <table className={`w-full table-fixed text-left text-sm ${tvs.length > 4 ? 'min-w-3xl' : 'min-w-2xl'}`}>
      <thead>
        <tr className="align-bottom">
          <th className="w-36" />
          {tvs.map(tv => (
            <th key={tv.id} scope="col" className="p-3 font-semibold text-fg">
              <TvThumb tv={tv} night={night} className="mb-3 w-full drop-shadow-lg" />
              {'owned' in tv && <span className="block font-normal text-muted">Your TV now</span>}
              {tv.size}&quot; {tv.brand} {tv.model}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {compareRowsFor(weights).map(({ label, text, rank }) => {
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
        <tr className="border-t border-line align-top">
          <th scope="row" className="py-3 pr-3 font-medium text-muted">
            FreeSync
          </th>
          {tvs.map(tv => (
            <td key={tv.id} className="p-3 text-fg">
              {tv.freeSync === 'No' ? 'No' : tv.freeSync ? <FreeSyncBadge tv={tv} /> : 'Not confirmed'}
            </td>
          ))}
        </tr>
        <tr className="border-t border-line align-top">
          <th scope="row" className="py-3 pr-3 font-medium text-muted">
            Buy
          </th>
          {tvs.map(tv => (
            <td key={tv.id} className={`px-3 ${'owned' in tv ? 'py-3 text-fg' : 'py-0.5'}`}>
              {'owned' in tv
                ? '–'
                : tvBuyLinks(tv).map(({ store, url }) => (
                    <a
                      key={store}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Buy the ${tvName(tv)} at ${store} (opens in a new tab)`}
                      className="flex min-h-11 items-center text-link hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                      {store}
                    </a>
                  ))}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  </div>
);
