'use client';

import { useMemo, useState } from 'react';
import type { ZillowProperty, ZillowSortKey } from '@/types/zillow';
import { sortListings } from '@/utils/zillow';
import { PropertyCard } from './PropertyCard';

interface PropertyGridProps {
  properties: ZillowProperty[];
}

const SORT_OPTIONS: { value: ZillowSortKey; label: string }[] = [
  { value: 'commute', label: 'Shortest commute' },
  { value: 'rentAsc', label: 'Rent (low to high)' },
  { value: 'rentDesc', label: 'Rent (high to low)' },
  { value: 'sqft', label: 'Most space' },
  { value: 'beds', label: 'Most bedrooms' }
];

export const PropertyGrid = ({ properties }: PropertyGridProps) => {
  const [sortKey, setSortKey] = useState<ZillowSortKey>('commute');
  const sorted = useMemo(() => sortListings(properties, sortKey), [properties, sortKey]);

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <label className="flex items-center gap-2 text-sm text-neutral-200">
          Sort by
          <select
            value={sortKey}
            onChange={e => setSortKey(e.target.value as ZillowSortKey)}
            className="cursor-pointer rounded-lg border border-[var(--color-brand-300)] bg-[var(--color-brand-100)] px-3 py-1.5 font-semibold text-[var(--color-brand-800)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-500)]"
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
          <PropertyCard key={property.link || property.address} property={property} eager={index < 3} />
        ))}
      </div>
    </div>
  );
};
