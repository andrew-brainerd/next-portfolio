'use client';

import { useMemo, useState } from 'react';
import { ZILLOW_CARD_OPTIONS, ZILLOW_RANKING_ENABLED } from '@/constants/zillow';
import { useZillowCardOption } from '@/hooks/useZillowCardOption';
import type { ZillowCardOption, ZillowProperty, ZillowSortKey } from '@/types/zillow';
import { sortListings } from '@/utils/zillow';
import { PropertyCard } from './PropertyCard';

interface PropertyGridProps {
  properties: ZillowProperty[];
  onAskGoogle?: (property: ZillowProperty) => void;
  canRank?: boolean;
  canHide?: boolean;
}

const SORT_OPTIONS: { value: ZillowSortKey; label: string }[] = [
  ...(ZILLOW_RANKING_ENABLED ? [{ value: 'rank' as const, label: 'Our ranking' }] : []),
  { value: 'commute', label: 'Shortest commute' },
  { value: 'rentAsc', label: 'Rent (low to high)' },
  { value: 'rentDesc', label: 'Rent (high to low)' },
  { value: 'sqft', label: 'Most space' },
  { value: 'beds', label: 'Most bedrooms' }
];

interface CardOptionToggleProps {
  option: ZillowCardOption;
  label: string;
}

const CardOptionToggle = ({ option, label }: CardOptionToggleProps) => {
  const [show, setShow] = useZillowCardOption(option);
  return (
    <label className="flex cursor-pointer items-center gap-2 text-fg">
      <input
        type="checkbox"
        checked={show}
        onChange={event => setShow(event.target.checked)}
        className="h-4 w-4 accent-accent"
      />
      {label}
    </label>
  );
};

export const PropertyGrid = ({ properties, onAskGoogle, canRank = false, canHide = false }: PropertyGridProps) => {
  const [sortKey, setSortKey] = useState<ZillowSortKey>(ZILLOW_RANKING_ENABLED ? 'rank' : 'commute');
  const sorted = useMemo(() => sortListings(properties, sortKey), [properties, sortKey]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-end gap-x-5 gap-y-2">
        <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <legend className="float-left mr-1 text-muted">Show</legend>
          {ZILLOW_CARD_OPTIONS.map(({ option, label }) => (
            <CardOptionToggle key={option} option={option} label={label} />
          ))}
        </fieldset>
        <label className="flex items-center gap-2 text-sm text-muted">
          Sort by
          <select
            value={sortKey}
            onChange={e => setSortKey(e.target.value as ZillowSortKey)}
            className="cursor-pointer rounded-lg border border-line bg-surface px-3 py-1.5 font-semibold text-fg focus:outline-none focus:ring-2 focus:ring-focus"
          >
            {SORT_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:card-grid-88">
        {sorted.map((property, index) => (
          <PropertyCard
            key={property.link || property.address}
            property={property}
            eager={index < 3}
            onAskGoogle={onAskGoogle}
            canRank={canRank}
            canHide={canHide}
          />
        ))}
      </div>
    </div>
  );
};
