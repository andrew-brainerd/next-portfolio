'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PropertyTable } from './PropertyTable';
import { PropertyMap } from './PropertyMap';
import { PropertyGrid } from './PropertyGrid';
import { ZILLOW_VIEW_KEY } from '@/constants/zillow';
import type { ZillowProperty } from '@/types/zillow';

interface PropertyViewsProps {
  properties: ZillowProperty[];
  isLoggedIn: boolean;
  onAskGoogle?: (property: ZillowProperty) => void;
  canHide?: boolean;
}

type ViewMode = 'grid' | 'table' | 'map';

const VIEW_MODES: { value: ViewMode; label: string }[] = [
  { value: 'grid', label: 'Grid' },
  { value: 'table', label: 'Table' },
  { value: 'map', label: 'Map' }
];

export const PropertyViews = ({ properties, isLoggedIn, onAskGoogle, canHide = false }: PropertyViewsProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const viewParam = searchParams.get('view');
  const isInitialMount = useRef(true);

  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    return VIEW_MODES.some(mode => mode.value === viewParam) ? (viewParam as ViewMode) : 'grid';
  });

  // So "All homes" on a home's page comes back to this view
  useEffect(() => {
    try {
      sessionStorage.setItem(ZILLOW_VIEW_KEY, viewMode);
    } catch {
      // Storage blocked: the link falls back to the grid
    }
  }, [viewMode]);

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
      <div role="group" aria-label="View" className="mb-6 inline-flex rounded-xl border border-line bg-surface p-1">
        {VIEW_MODES.map(mode => (
          <button
            key={mode.value}
            type="button"
            aria-pressed={viewMode === mode.value}
            onClick={() => setViewMode(mode.value)}
            className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
              viewMode === mode.value ? 'bg-accent text-on-accent' : 'text-muted hover:text-fg'
            }`}
          >
            {mode.label}
          </button>
        ))}
      </div>

      {viewMode === 'grid' && <PropertyGrid properties={properties} onAskGoogle={onAskGoogle} canRank={isLoggedIn} canHide={canHide} />}
      {viewMode === 'table' && <PropertyTable properties={properties} isLoggedIn={isLoggedIn} canHide={canHide} />}
      {viewMode === 'map' && <PropertyMap properties={properties} />}
    </>
  );
};
