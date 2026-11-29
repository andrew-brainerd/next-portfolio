'use client';

import { useMemo, useState } from 'react';

import { GameCover } from '@/components/steam/GameCover';
import { MINIMUM_PLAYTIME } from '@/constants/steam';
import { useLocalJson } from '@/hooks/useLocalJson';
import type { ProcessedSteamGame, SteamLibraryPrefs, SteamLibrarySort, SteamLibraryView } from '@/types/steam';
import { displayGameName, formatLastPlayed, formatPlaytime, searchLibrary, sortLibrary } from '@/utils/steamLibrary';

const PREFS_KEY = 'steam:library';

const SORTS: { value: SteamLibrarySort; label: string }[] = [
  { value: 'playtime', label: 'Most played' },
  { value: 'recent', label: 'Recent' },
  { value: 'name', label: 'A–Z' }
];

const VIEWS: { value: SteamLibraryView; label: string }[] = [
  { value: 'grid', label: 'Grid' },
  { value: 'list', label: 'List' }
];

interface SteamLibraryProps {
  games: ProcessedSteamGame[];
  now: number;
}

interface SegmentedProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

const Segmented = <T extends string>({ label, options, value, onChange }: SegmentedProps<T>) => (
  <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-lg border border-line bg-surface p-1">
    {options.map(option => (
      <button
        key={option.value}
        type="button"
        role="radio"
        aria-checked={value === option.value}
        onClick={() => onChange(option.value)}
        className={`cursor-pointer rounded-md px-3 py-1 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
          value === option.value ? 'bg-accent-soft text-link' : 'text-muted hover:text-fg'
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

const storeUrl = (appId: number) => `https://store.steampowered.com/app/${appId}`;

// Hours toward time-to-beat when known, otherwise share of the most-played game
const progressFor = (game: ProcessedSteamGame, maxMinutes: number) =>
  game.hoursToBeat ? game.playtime_forever / 60 / game.hoursToBeat : game.playtime_forever / maxMinutes;

const playtimeLabel = (game: ProcessedSteamGame) =>
  game.hoursToBeat
    ? `${formatPlaytime(game.playtime_forever)} of ${Math.round(game.hoursToBeat)} h to beat`
    : formatPlaytime(game.playtime_forever);

export const SteamLibrary = ({ games, now }: SteamLibraryProps) => {
  const [prefs, setPrefs] = useLocalJson<SteamLibraryPrefs>(PREFS_KEY);
  const [query, setQuery] = useState('');
  const sort = prefs?.sort ?? 'playtime';
  const view = prefs?.view ?? 'grid';

  const maxMinutes = Math.max(1, ...games.map(game => game.playtime_forever));
  const ranks = useMemo(() => new Map(games.map((game, index) => [game.appid, index + 1])), [games]);
  const shown = useMemo(() => sortLibrary(searchLibrary(games, query), sort), [games, query, sort]);

  return (
    <section aria-labelledby="library">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h2 id="library" className="mr-auto font-oswald text-2xl text-fg">
          Library{' '}
          <span className="text-base text-subtle">
            {shown.length.toLocaleString('en-US')} games with {MINIMUM_PLAYTIME}+ hours
          </span>
        </h2>
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search games"
          aria-label="Search games"
          className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-fg placeholder:text-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:w-56"
        />
        <Segmented label="Sort" options={SORTS} value={sort} onChange={value => setPrefs({ ...prefs, sort: value })} />
        <Segmented label="View" options={VIEWS} value={view} onChange={value => setPrefs({ ...prefs, view: value })} />
      </div>

      {shown.length === 0 ? (
        <p className="py-10 text-center text-muted">No games match “{query}”.</p>
      ) : view === 'grid' ? (
        <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 min-[480px]:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
          {shown.map(game => {
            const name = displayGameName(game.name);
            return (
              <li key={game.appid}>
                <a href={storeUrl(game.appid)} target="_blank" rel="noreferrer" className="block" title={name}>
                  <GameCover
                    appId={game.appid}
                    name={name}
                    storeCover={game.coverUrl}
                    storeHeader={game.headerUrl}
                    caption={{ title: name, meta: playtimeLabel(game) }}
                    completed={game.isCompleted}
                    progress={progressFor(game, maxMinutes)}
                    tilt
                  />
                </a>
              </li>
            );
          })}
        </ul>
      ) : (
        <ol className="m-0 list-none divide-y divide-line rounded-xl border border-line bg-surface p-0">
          {shown.map(game => {
            const name = displayGameName(game.name);
            const lastPlayed = formatLastPlayed(game.rtime_last_played, now);
            return (
              <li key={game.appid}>
                <a
                  href={storeUrl(game.appid)}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center gap-3 px-3 py-2 transition-colors hover:bg-surface-raised sm:gap-4"
                >
                  <span className="w-8 shrink-0 text-right font-oswald text-lg text-subtle">{ranks.get(game.appid)}</span>
                  <GameCover appId={game.appid} name={name} variant="header"
                    storeHeader={game.headerUrl}
                    className="w-20 shrink-0 sm:w-28"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-oswald text-lg text-fg group-hover:text-link">
                      {name}
                      {game.isCompleted && (
                        <span className="ml-2 align-middle text-xs text-success" title="Completed">
                          ✓<span className="hidden sm:inline"> Completed</span>
                        </span>
                      )}
                    </p>
                    <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface-raised">
                      <div
                        className="h-full rounded-full bg-accent"
                        style={{ width: `${Math.round(Math.min(1, progressFor(game, maxMinutes)) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm text-fg">{playtimeLabel(game)}</p>
                    {lastPlayed && <p className="hidden text-xs text-subtle sm:block">{lastPlayed}</p>}
                  </div>
                </a>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
};
