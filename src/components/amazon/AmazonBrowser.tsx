'use client';

import { useDeferredValue, useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { getAmazonHistory } from '@/api/amazon';
import { AmazonItemList } from '@/components/amazon/AmazonItemList';
import { Button } from '@/components/Button';
import { AMAZON_PAGE_SIZE, AMAZON_SORTS, DEFAULT_AMAZON_FILTERS, TECH_PREVIEW_SIZE } from '@/constants/amazon';
import { AMAZON_ROUTE, AMAZON_TECH_ROUTE } from '@/constants/routes';
import type { AmazonFilters, AmazonHistory, AmazonReveal, AmazonSort, AmazonView } from '@/types/amazon';
import {
  concealItems,
  formatPrice,
  groupItems,
  groupNameOf,
  itemsInView,
  searchItems,
  sortItems,
  totalSpent,
  yearsOf
} from '@/utils/amazon';

interface AmazonBrowserProps {
  history: AmazonHistory;
}

const VIEWS: { view: AmazonView; href: string; label: string }[] = [
  { view: 'all', href: AMAZON_ROUTE, label: 'Everything' },
  { view: 'tech', href: AMAZON_TECH_ROUTE, label: 'Computers & electronics' }
];

const FIELD_CLASS =
  'rounded-lg border border-line bg-surface-raised px-3 py-2 text-base text-fg placeholder:text-subtle focus:border-focus focus:outline-none';

const chipClass = (active: boolean) =>
  `cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
    active ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface text-muted hover:text-fg'
  }`;

export const AmazonBrowser = ({ history }: AmazonBrowserProps) => {
  const view: AmazonView = usePathname() === AMAZON_TECH_ROUTE ? 'tech' : 'all';
  const [items, setItems] = useState(history.items);
  const [reveal, setReveal] = useState<AmazonReveal>({ prices: false, sensitive: false });
  const [filters, setFilters] = useState<AmazonFilters>(DEFAULT_AMAZON_FILTERS);
  const [limit, setLimit] = useState(AMAZON_PAGE_SIZE);
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();
  const applied = useDeferredValue(filters);

  const viewItems = useMemo(() => itemsInView(items, view), [items, view]);
  const years = useMemo(() => yearsOf(viewItems), [viewItems]);
  const found = useMemo(() => sortItems(searchItems(viewItems, applied), applied.sort), [viewItems, applied]);
  const groups = useMemo(() => groupItems(found, view), [found, view]);
  const results = useMemo(
    () => (applied.group ? found.filter(item => groupNameOf(item, view) === applied.group) : found),
    [found, applied.group, view]
  );

  const change = (patch: Partial<AmazonFilters>) => {
    setFilters(current => ({ ...current, ...patch }));
    setLimit(AMAZON_PAGE_SIZE);
  };

  const toggleReveal = (key: keyof AmazonReveal) => {
    const next = { ...reveal, [key]: !reveal[key] };
    setError('');
    if (!next[key]) {
      setReveal(next);
      setItems(current => concealItems(current, next));
      if (key === 'prices' && filters.sort.startsWith('price')) change({ sort: 'newest' });
      return;
    }
    startTransition(async () => {
      const result = await getAmazonHistory(next);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setItems(result.data.items);
      setReveal(next);
    });
  };

  const isFiltered = Boolean(filters.search || filters.group || filters.year);
  const showGrouped = view === 'tech' && !applied.group;

  return (
    <div className="page-shell py-6 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-oswald text-4xl text-fg">Amazon history</h1>
        <div className="flex flex-wrap gap-2" aria-busy={isPending}>
          <Button
            variant="secondary"
            size="sm"
            aria-pressed={reveal.prices}
            disabled={isPending}
            onClick={() => toggleReveal('prices')}
          >
            {reveal.prices ? 'Hide prices' : 'Show prices'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            aria-pressed={reveal.sensitive}
            disabled={isPending}
            onClick={() => toggleReveal('sensitive')}
          >
            {reveal.sensitive ? 'Hide private items' : 'Show private items'}
          </Button>
        </div>
      </header>

      <nav aria-label="Views" className="mt-5 flex gap-6 border-b border-line">
        {VIEWS.map(({ view: id, href, label }) => (
          <Link
            key={id}
            href={href}
            aria-current={id === view ? 'page' : undefined}
            onClick={() => id !== view && change({ group: '', year: '' })}
            className={`-mb-px border-b-2 pb-2 ${
              id === view ? 'border-accent text-fg' : 'border-transparent text-muted hover:text-fg'
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className="mt-5 flex flex-wrap gap-3">
        <input
          type="search"
          aria-label="Search items"
          placeholder="Search items"
          value={filters.search}
          onChange={event => change({ search: event.target.value })}
          className={`${FIELD_CLASS} min-w-0 flex-1 basis-64`}
        />
        {view === 'all' && (
          <select
            aria-label="Category"
            value={filters.group}
            onChange={event => change({ group: event.target.value })}
            className={FIELD_CLASS}
          >
            <option value="">All categories</option>
            {filters.group && !groups.some(({ name }) => name === filters.group) && (
              <option value={filters.group}>{filters.group} (0)</option>
            )}
            {groups.map(({ name, items: grouped }) => (
              <option key={name} value={name}>
                {name} ({grouped.length})
              </option>
            ))}
          </select>
        )}
        <select
          aria-label="Year"
          value={filters.year}
          onChange={event => change({ year: event.target.value })}
          className={FIELD_CLASS}
        >
          <option value="">All years</option>
          {years.map(year => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort"
          value={filters.sort}
          onChange={event => change({ sort: event.target.value as AmazonSort })}
          className={FIELD_CLASS}
        >
          {AMAZON_SORTS.filter(({ needsPrices }) => reveal.prices || !needsPrices).map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {view === 'tech' && (
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Type">
          <button
            type="button"
            aria-pressed={!filters.group}
            onClick={() => change({ group: '' })}
            className={chipClass(!filters.group)}
          >
            All types
          </button>
          {groups.map(({ name, items: grouped }) => (
            <button
              key={name}
              type="button"
              aria-pressed={filters.group === name}
              onClick={() => change({ group: filters.group === name ? '' : name })}
              className={chipClass(filters.group === name)}
            >
              {name} {grouped.length}
            </button>
          ))}
        </div>
      )}

      <div className="mt-5 mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
        <p role="status">
          {results.length.toLocaleString('en-US')} {results.length === 1 ? 'item' : 'items'}
          {reveal.prices && `, ${formatPrice(totalSpent(results))}`}
        </p>
        {isFiltered && (
          <button
            type="button"
            onClick={() => change({ search: '', group: '', year: '' })}
            className="cursor-pointer text-link hover:underline"
          >
            Clear filters
          </button>
        )}
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
      </div>

      {results.length === 0 && <p className="py-16 text-center text-muted">Nothing matches.</p>}

      {showGrouped ? (
        <div className="grid items-start gap-x-6 gap-y-8 xl:grid-cols-2">
          {groups.map(({ name, items: grouped }) => (
            <section key={name} className="min-w-0">
              <h2 className="mb-2 font-oswald text-2xl text-fg">{name}</h2>
              <AmazonItemList
                items={grouped.slice(0, TECH_PREVIEW_SIZE)}
                view={view}
                showPrices={reveal.prices}
                showGroup={false}
              />
              {grouped.length > TECH_PREVIEW_SIZE && (
                <Button variant="ghost" size="sm" className="mt-2" onClick={() => change({ group: name })}>
                  Show all {grouped.length}
                </Button>
              )}
            </section>
          ))}
        </div>
      ) : (
        results.length > 0 && <AmazonItemList items={results.slice(0, limit)} view={view} showPrices={reveal.prices} />
      )}

      {!showGrouped && results.length > limit && (
        <div className="mt-5 text-center">
          <Button variant="secondary" onClick={() => setLimit(limit + AMAZON_PAGE_SIZE)}>
            Show more
          </Button>
        </div>
      )}
    </div>
  );
};
