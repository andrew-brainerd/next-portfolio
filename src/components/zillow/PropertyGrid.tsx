'use client';

import { useMemo, useState } from 'react';
import { useZillowCardTags } from '@/hooks/useZillowCardTags';
import type { ZillowProperty, ZillowSortKey } from '@/types/zillow';
import { sortListings } from '@/utils/zillow';
import { PropertyCard } from './PropertyCard';

interface PropertyGridProps {
  properties: ZillowProperty[];
  onAskGoogle?: (property: ZillowProperty) => void;
}

const SORT_OPTIONS: { value: ZillowSortKey; label: string }[] = [
  { value: 'commute', label: 'Shortest commute' },
  { value: 'rentAsc', label: 'Rent (low to high)' },
  { value: 'rentDesc', label: 'Rent (high to low)' },
  { value: 'sqft', label: 'Most space' },
  { value: 'beds', label: 'Most bedrooms' }
];

export const PropertyGrid = ({ properties, onAskGoogle }: PropertyGridProps) => {
  const [sortKey, setSortKey] = useState<ZillowSortKey>('commute');
  const sorted = useMemo(() => sortListings(properties, sortKey), [properties, sortKey]);
  const [showTags, setShowTags] = useZillowCardTags();

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-end gap-x-5 gap-y-2">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-fg">
          <input
            type="checkbox"
            checked={showTags}
            onChange={event => setShowTags(event.target.checked)}
            className="h-4 w-4 accent-accent"
          />
          Show tags
        </label>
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

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {sorted.map((property, index) => (
          <PropertyCard
            key={property.link || property.address}
            property={property}
            eager={index < 3}
            onAskGoogle={onAskGoogle}
          />
        ))}
      </div>
    </div>
  );
};
