'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PropertyTable } from './PropertyTable';
import { PropertyMap } from './PropertyMap';
import { PropertyGrid } from './PropertyGrid';
import type { ZillowProperty } from '@/types/zillow';

interface PropertyViewsProps {
  properties: ZillowProperty[];
  isLoggedIn: boolean;
}

type ViewMode = 'grid' | 'table' | 'map';

const VIEW_MODES: { value: ViewMode; label: string }[] = [
  { value: 'grid', label: 'Grid View' },
  { value: 'table', label: 'Table View' },
  { value: 'map', label: 'Map View' }
];

export const PropertyViews = ({ properties, isLoggedIn }: PropertyViewsProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const viewParam = searchParams.get('view');
  const isInitialMount = useRef(true);

  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    return VIEW_MODES.some(mode => mode.value === viewParam) ? (viewParam as ViewMode) : 'grid';
  });

  useEffect(() => {
    // Skip updating URL on initial mount
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    // Update URL when view mode changes from user interaction
    const params = new URLSearchParams(searchParams.toString());
    if (params.get('view') !== viewMode) {
      params.set('view', viewMode);
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }, [viewMode, router, searchParams]);

  return (
    <>
      <div className="mb-6 flex gap-2">
        {VIEW_MODES.map(mode => (
          <button
            key={mode.value}
            onClick={() => setViewMode(mode.value)}
            className={`px-6 py-2 rounded-lg font-semibold transition-all ${
              viewMode === mode.value
                ? 'bg-[var(--color-brand-700)] text-white shadow-lg'
                : 'bg-[var(--color-brand-100)]/85 text-[var(--color-brand-800)] hover:bg-[var(--color-brand-200)]/85 border border-[var(--color-brand-300)]'
            }`}
          >
            {mode.label}
          </button>
        ))}
      </div>

      {viewMode === 'grid' && <PropertyGrid properties={properties} />}
      {viewMode === 'table' && <PropertyTable properties={properties} isLoggedIn={isLoggedIn} />}
      {viewMode === 'map' && <PropertyMap properties={properties} />}
    </>
  );
};
