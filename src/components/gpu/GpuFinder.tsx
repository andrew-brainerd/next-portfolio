'use client';

import { useEffect, useMemo, useState } from 'react';

import { searchGpus } from '@/api/gpu';
import { Button } from '@/components/Button';
import { ComputerPanel } from '@/components/gpu/ComputerPanel';
import { GpuFilterPanel } from '@/components/gpu/GpuFilterPanel';
import { GpuListingCard } from '@/components/gpu/GpuListingCard';
import { GpuModelCard } from '@/components/gpu/GpuModelCard';
import {
  DEFAULT_GPU_FILTERS,
  GPU_MODELS,
  GPU_PAGE_SIZE,
  GPU_SEARCH_DELAY_MS,
  GPU_SORTS,
  GPU_STORAGE_KEY
} from '@/constants/gpu';
import type { GpuFilters, GpuFitFilter, GpuPageData, GpuSavedState, GpuSearchResult, GpuSort } from '@/types/gpu';
import {
  betterPicks,
  filterMatches,
  fitOf,
  isComputerKnown,
  matchListings,
  parseSavedGpuState,
  searchFor
} from '@/utils/gpu';

const FIELD_CLASS =
  'rounded-lg border border-line bg-surface-raised px-3 py-2 text-base text-fg placeholder:text-subtle focus:border-focus focus:outline-none';

const FIT_OPTIONS: { value: GpuFitFilter; label: string }[] = [
  { value: 'all', label: 'Show every card' },
  { value: 'possible', label: 'Hide cards that won’t work' },
  { value: 'sure', label: 'Only cards that should fit' }
];

interface SearchState {
  key: string;
  result: GpuSearchResult;
  error: string;
  loadedAt: number;
}

const NO_RESULT: GpuSearchResult = { listings: [], failedQueries: [] };

export const GpuFinder = ({ ebayReady, cases }: GpuPageData) => {
  // null until the saved choices are read, which only the browser can do
  const [state, setState] = useState<GpuSavedState | null>(null);
  const [search, setSearch] = useState<SearchState>({ key: '', result: NO_RESULT, error: '', loadedAt: 0 });
  const [limit, setLimit] = useState(GPU_PAGE_SIZE);
  const [attempt, setAttempt] = useState(0);
  const [showPanel, setShowPanel] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(GPU_STORAGE_KEY);
    } catch {
      // Storage blocked: start from the defaults
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(parseSavedGpuState(saved));
  }, []);

  useEffect(() => {
    if (!state) return;
    try {
      localStorage.setItem(GPU_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage blocked: the choices still apply for this visit
    }
  }, [state]);

  const filters = state?.filters ?? DEFAULT_GPU_FILTERS;
  const request = state && ebayReady ? searchFor(filters) : null;
  const key = request ? `${attempt}:${JSON.stringify(request)}` : '';

  useEffect(() => {
    if (!key) return;
    let isCurrent = true;
    const timer = setTimeout(async () => {
      const result = await searchGpus(JSON.parse(key.slice(key.indexOf(':') + 1)));
      if (!isCurrent) return;
      setSearch({
        key,
        result: result.ok ? result.data : NO_RESULT,
        error: result.ok ? '' : result.message,
        loadedAt: Date.now()
      });
    }, GPU_SEARCH_DELAY_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [key]);

  const computer = state?.computer;
  const matches = useMemo(
    () => (computer ? filterMatches(matchListings(search.result.listings, computer), filters) : []),
    [search.result, computer, filters]
  );

  if (!state || !computer) return <div className="page-shell min-h-screen" />;

  const isSearching = key !== '' && search.key !== key;
  const change = (patch: Partial<GpuFilters>) => {
    setState({ ...state, filters: { ...filters, ...patch } });
    setLimit(GPU_PAGE_SIZE);
  };
  const suggested = filters.text.trim() ? null : betterPicks(filters.modelIds, computer);
  const knowsComputer = isComputerKnown(computer);
  const guide = GPU_MODELS.filter(
    model =>
      filters.modelIds.includes(model.id) &&
      model.vram >= filters.minVram &&
      (filters.fit === 'all' || fitOf(model, model.name, computer).status !== 'no') &&
      (filters.fit !== 'sure' || fitOf(model, model.name, computer).status === 'fits')
  ).reverse();

  const panel = (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="gpu-computer">
        <h2 id="gpu-computer" className="mb-2 font-oswald text-2xl text-fg">
          The computer
        </h2>
        <ComputerPanel
          computer={computer}
          savedCases={cases}
          caseId={state.caseId}
          onChange={(next, caseId) => setState(current => current && { ...current, computer: next, caseId })}
        />
      </section>
      <section aria-labelledby="gpu-filters" className="border-t border-line pt-5">
        <h2 id="gpu-filters" className="mb-3 font-oswald text-2xl text-fg">
          Filters
        </h2>
        <GpuFilterPanel filters={filters} computer={computer} onChange={change} />
      </section>
    </div>
  );

  return (
    <div className="page-shell py-6 sm:py-8">
      <h1 className="font-oswald text-4xl text-fg">GPU finder</h1>
      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-8">
        <aside className="rounded-xl border border-line bg-surface p-4">
          <button
            type="button"
            aria-expanded={showPanel}
            aria-controls="gpu-panel"
            onClick={() => setShowPanel(!showPanel)}
            className="w-full cursor-pointer text-left font-medium text-link lg:hidden"
          >
            {showPanel ? 'Hide computer and filters' : 'Show computer and filters'}
          </button>
          <div id="gpu-panel" className={`mt-4 lg:mt-0 lg:block ${showPanel ? '' : 'hidden'}`}>
            {panel}
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap gap-3">
            {ebayReady && (
              <input
                type="search"
                aria-label="Search for another card"
                placeholder="Or search for any card"
                value={filters.text}
                onChange={event => change({ text: event.target.value })}
                className={`${FIELD_CLASS} min-w-0 flex-1 basis-56`}
              />
            )}
            {knowsComputer && (
              <select
                aria-label="Fit"
                value={filters.fit}
                onChange={event => change({ fit: event.target.value as GpuFitFilter })}
                className={FIELD_CLASS}
              >
                {FIT_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            )}
            {ebayReady && (
              <select
                aria-label="Sort"
                value={filters.sort}
                onChange={event => change({ sort: event.target.value as GpuSort })}
                className={FIELD_CLASS}
              >
                {GPU_SORTS.map(({ id, label }) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </div>

          {suggested && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-accent-soft p-4 text-fg">
              Some of your picked cards won’t work in this computer.
              <Button size="sm" onClick={() => change({ modelIds: suggested, minVram: 0 })}>
                Pick cards that suit it
              </Button>
            </div>
          )}

          {ebayReady ? (
            <>
              <div className="my-4 flex min-h-6 flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                <p role="status">
                  {isSearching
                    ? 'Searching eBay…'
                    : key && !search.error && `${matches.length} ${matches.length === 1 ? 'listing' : 'listings'}`}
                </p>
                {!isSearching && search.result.failedQueries.length > 0 && (
                  <p className="text-warning">eBay didn’t answer for {search.result.failedQueries.join(', ')}.</p>
                )}
                {!isSearching && key && (
                  <button
                    type="button"
                    onClick={() => setAttempt(attempt + 1)}
                    className="cursor-pointer text-link hover:underline"
                  >
                    Refresh
                  </button>
                )}
              </div>
              {!key ? (
                <p className="py-16 text-center text-muted">Pick a card in the filters, or type one above.</p>
              ) : search.error && !isSearching ? (
                <p role="alert" className="py-16 text-center text-danger">
                  {search.error}
                </p>
              ) : matches.length === 0 && !isSearching ? (
                <p className="py-16 text-center text-muted">
                  Nothing matches. Try a higher price, more cards or a looser fit.
                </p>
              ) : (
                <div className={`grid card-grid-64 gap-4 transition-opacity ${isSearching ? 'opacity-50' : ''}`}>
                  {matches.slice(0, limit).map(match => (
                    <GpuListingCard key={match.listing.id} match={match} now={search.loadedAt} />
                  ))}
                </div>
              )}
              {matches.length > limit && (
                <div className="mt-6 text-center">
                  <Button variant="secondary" onClick={() => setLimit(limit + GPU_PAGE_SIZE)}>
                    Show more
                  </Button>
                </div>
              )}
            </>
          ) : (
            <>
              <p className={`text-muted ${knowsComputer || suggested ? 'my-4' : 'mb-4'}`}>
                Live listings will appear here once eBay is connected. Until then, each card links to its eBay search.
              </p>
              {guide.length > 0 ? (
                <div className="grid card-grid-64 gap-4">
                  {guide.map(model => (
                    <GpuModelCard key={model.id} model={model} computer={computer} filters={filters} />
                  ))}
                </div>
              ) : (
                <p className="py-16 text-center text-muted">
                  None of the picked cards match. Pick others or loosen the filters.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
