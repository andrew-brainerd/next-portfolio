'use client';

import { useMemo, useState } from 'react';

import { GameCover } from '@/components/steam/GameCover';
import type { Deck60Game } from '@/types/steam';
import { searchLibrary } from '@/utils/steamLibrary';

export interface DeckGridGame extends Deck60Game {
  owned: boolean;
  coverUrl?: string;
  headerUrl?: string;
}

type DeckFilter = 'all' | 'unowned';

interface DeckGridProps {
  games: DeckGridGame[];
}

// Searchable, filterable cover grid for the Steam Deck 60fps list
export const DeckGrid = ({ games }: DeckGridProps) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<DeckFilter>('all');
  const unownedCount = useMemo(() => games.filter(game => !game.owned).length, [games]);

  const shown = useMemo(() => {
    const pool = filter === 'unowned' ? games.filter(game => !game.owned) : games;
    return searchLibrary(pool, query);
  }, [games, filter, query]);

  // Most of the list comes from my library, so the few games I don't own are the ones worth flagging
  const chips: { value: DeckFilter; label: string }[] = [
    { value: 'all', label: `All ${games.length}` },
    { value: 'unowned', label: `Not in my library ${unownedCount}` }
  ];

  return (
    <section aria-label="Games">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search games"
          aria-label="Search games"
          className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg placeholder:text-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:w-72"
        />
        {unownedCount > 0 && (
          <div role="radiogroup" aria-label="Filter" className="flex gap-2">
            {chips.map(chip => (
              <button
                key={chip.value}
                type="button"
                role="radio"
                aria-checked={filter === chip.value}
                onClick={() => setFilter(chip.value)}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                  filter === chip.value
                    ? 'border-link bg-accent-soft text-link'
                    : 'border-line bg-surface text-muted hover:text-fg'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}
        <p className="text-sm text-subtle sm:ml-auto" aria-live="polite">
          {shown.length.toLocaleString('en-US')} {shown.length === 1 ? 'game' : 'games'}
        </p>
      </div>

      {shown.length === 0 ? (
        <p className="py-10 text-center text-muted">No games match “{query}”.</p>
      ) : (
        <ul className="m-0 grid list-none grid-cols-3 gap-3 p-0 sm:grid-cols-4 sm:gap-5 md:grid-cols-5 lg:grid-cols-6">
          {shown.map(game => (
            <li key={game.appId}>
              <a
                href={`https://store.steampowered.com/app/${game.appId}`}
                target="_blank"
                rel="noreferrer"
                className="block"
                title={game.name}
              >
                <GameCover
                  appId={game.appId}
                  name={game.name}
                  storeCover={game.coverUrl}
                  storeHeader={game.headerUrl}
                  badge={game.owned ? undefined : 'Not owned'}
                  tilt
                />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
