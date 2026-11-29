import type { OwnedGame, SteamLibrarySort, SteamLibrarySummary } from '@/types/steam';
import { sortGamesByName } from '@/utils/steam';

const DAY_MS = 24 * 60 * 60 * 1000;

// Absolute dates use one zone so server and client render the same text
const DATE_ZONE = 'America/Detroit';

type LibraryGame = Pick<OwnedGame, 'appid' | 'name' | 'playtime_forever' | 'rtime_last_played'>;

export const summarizeLibrary = (
  owned: Pick<OwnedGame, 'appid' | 'playtime_forever'>[],
  recent: Pick<OwnedGame, 'playtime_2weeks'>[],
  completedAppIds: number[]
): SteamLibrarySummary => {
  const ownedIds = new Set(owned.map(game => game.appid));
  return {
    totalMinutes: owned.reduce((sum, game) => sum + (game.playtime_forever || 0), 0),
    gameCount: owned.filter(game => (game.playtime_forever || 0) > 0).length,
    recentMinutes: recent.reduce((sum, game) => sum + (game.playtime_2weeks || 0), 0),
    completedCount: completedAppIds.filter(id => ownedIds.has(id)).length
  };
};

/** 45 → "45 min", 252 → "4.2 h", 73_980 → "1,233 h" */
export const formatPlaytime = (minutes: number): string => {
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const hours = minutes / 60;
  if (hours < 10) return `${hours.toFixed(1).replace(/\.0$/, '')} h`;
  return `${Math.round(hours).toLocaleString('en-US')} h`;
};

/** Whole hours with separators, for headline stats. */
export const formatHoursNumber = (minutes: number): string => Math.round(minutes / 60).toLocaleString('en-US');

/** Steam's unix-seconds last-played time as "Today", "Yesterday", "3 days ago" or a date; null if never. */
export const formatLastPlayed = (unixSeconds: number, nowMs: number): string | null => {
  if (!unixSeconds) return null;
  const dayKey = (ms: number) => new Date(ms).toLocaleDateString('en-CA', { timeZone: DATE_ZONE });
  const days = Math.round((Date.parse(dayKey(nowMs)) - Date.parse(dayKey(unixSeconds * 1000))) / DAY_MS);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(unixSeconds * 1000).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: DATE_ZONE
  });
};

export const sortLibrary = <T extends LibraryGame>(games: T[], sort: SteamLibrarySort): T[] => {
  if (sort === 'name') return sortGamesByName(games);
  const key = sort === 'recent' ? 'rtime_last_played' : 'playtime_forever';
  return [...games].sort((a, b) => (b[key] || 0) - (a[key] || 0) || a.name.localeCompare(b.name));
};

export const searchLibrary = <T extends Pick<OwnedGame, 'name'>>(games: T[], query: string): T[] => {
  const needle = query.trim().toLowerCase();
  return needle ? games.filter(game => game.name.toLowerCase().includes(needle)) : games;
};

/** Steam's trademark clutter stripped from titles for display. */
export const displayGameName = (name: string): string =>
  name
    .replaceAll('(2009) - Multiplayer', '')
    .replaceAll('®', '')
    .replaceAll('™', '')
    .replaceAll(': Game of the Year', '')
    .trim();
