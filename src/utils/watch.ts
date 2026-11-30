import type { StreamingOption, WatchListItem, WatchStatus } from 'types/watch';

// Options included with a plain subscription (or free) count as "watch now"; rent/buy/addon cost extra.
const INCLUDED_TYPES = new Set<StreamingOption['type']>(['subscription', 'free']);

export interface SplitAvailability {
  // On a service the user subscribes to and included with the subscription — the primary "Watch now" links.
  primary: StreamingOption[];
  // Everything else: other services, plus rent/buy/addon on any service.
  more: StreamingOption[];
}

export const splitAvailability = (options: StreamingOption[], myServices: string[]): SplitAvailability => {
  const mine = new Set(myServices);
  const primaryByService = new Map<string, StreamingOption>();
  const more: StreamingOption[] = [];

  options.forEach(option => {
    // YouTube (imported videos) is free and always watchable, so it's primary regardless of the user's
    // subscribed services.
    const isMine = option.service.id === 'youtube' || (mine.has(option.service.id) && INCLUDED_TYPES.has(option.type));
    if (isMine) {
      // One "Watch now" per service, even if it lists multiple qualities.
      if (!primaryByService.has(option.service.id)) {
        primaryByService.set(option.service.id, option);
      }
    } else {
      more.push(option);
    }
  });

  return { primary: [...primaryByService.values()], more };
};

export const WATCH_STATUS_ORDER: WatchStatus[] = ['watching', 'watchlist', 'completed', 'dropped'];

export const WATCH_STATUS_LABELS: Record<WatchStatus, string> = {
  watching: 'Watching',
  watchlist: 'Watchlist',
  completed: 'Completed',
  dropped: 'Dropped'
};

export const groupByStatus = (items: WatchListItem[]): Record<WatchStatus, WatchListItem[]> => {
  const groups: Record<WatchStatus, WatchListItem[]> = {
    watchlist: [],
    watching: [],
    completed: [],
    dropped: []
  };

  items.forEach(item => {
    (groups[item.status] ?? groups.watchlist).push(item);
  });

  return groups;
};

// Any primary option that's expiring soon → surface a "leaving soon" badge on the card.
export const hasLeavingSoon = (options: StreamingOption[]): boolean => options.some(option => option.expiresSoon);

// A title "requires rental" when every streaming option is rent/buy — nothing is included with a
// subscription (or free). Unknown availability (no cached options) is not treated as rental.
export const requiresRental = (item: WatchListItem): boolean => {
  const options = item.media?.streamingOptions ?? [];
  return options.length > 0 && options.every(option => option.type === 'rent' || option.type === 'buy');
};

export type WatchSort = 'leaving' | 'added' | 'title' | 'year';

export const WATCH_SORT_LABELS: Record<WatchSort, string> = {
  leaving: 'Leaving soon first',
  added: 'Recently added',
  title: 'A–Z',
  year: 'Newest release'
};

/** Earliest leaving date per service, across every included listing on the user's services. */
export const serviceLeavingDates = (item: WatchListItem, myServices: string[]): Map<string, number> => {
  const mine = new Set(myServices);
  const dates = new Map<string, number>();
  for (const option of item.media?.streamingOptions ?? []) {
    if (!mine.has(option.service.id) || !INCLUDED_TYPES.has(option.type) || !option.expiresSoon || !option.expiresOn)
      continue;
    const current = dates.get(option.service.id);
    if (current === undefined || option.expiresOn < current) dates.set(option.service.id, option.expiresOn);
  }
  return dates;
};

/** Earliest expiry among the options the user can watch now, if any is leaving soon. */
export const leavingDate = (item: WatchListItem, myServices: string[]): number | null => {
  const dates = [...serviceLeavingDates(item, myServices).values()];
  return dates.length ? Math.min(...dates) : null;
};

const titleOf = (item: WatchListItem) => (item.media?.title ?? item.id).replace(/^the\s+/i, '');

export const sortWatchItems = (items: WatchListItem[], sort: WatchSort, myServices: string[]): WatchListItem[] => {
  const byTitle = (a: WatchListItem, b: WatchListItem) =>
    titleOf(a).localeCompare(titleOf(b), 'en', { sensitivity: 'base' });
  const sorted = [...items];
  if (sort === 'title') return sorted.sort(byTitle);
  if (sort === 'added') return sorted.sort((a, b) => b.addedAt - a.addedAt || byTitle(a, b));
  if (sort === 'year') return sorted.sort((a, b) => (b.media?.year ?? 0) - (a.media?.year ?? 0) || byTitle(a, b));
  // Leaving soon first (soonest expiry first), then most recently updated
  return sorted.sort((a, b) => {
    const aLeaving = leavingDate(a, myServices);
    const bLeaving = leavingDate(b, myServices);
    if (aLeaving !== bLeaving) {
      if (aLeaving === null) return 1;
      if (bLeaving === null) return -1;
      return aLeaving - bLeaving;
    }
    return b.updatedAt - a.updatedAt || byTitle(a, b);
  });
};

/** "S2 · E5" for a series with saved progress. */
export const progressLabel = (item: WatchListItem): string | null =>
  item.progress ? `S${item.progress.season} · E${item.progress.episode}` : null;

/** Unix seconds → "Jan 5". */
export const formatLeavingDate = (unixSeconds: number): string =>
  new Date(unixSeconds * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export interface Episode {
  season: number;
  episode: number;
}

/** Episodes per season, from the streaming data; empty when unknown. */
export const episodeCounts = (item: WatchListItem): number[] =>
  (item.media?.seasons ?? []).map(season => season.episodes.length);

/** The episode after the last one watched, or null once the final known episode is done. */
export const nextEpisode = (progress: Episode | undefined, counts: number[]): Episode | null => {
  if (!progress) return { season: 1, episode: 1 };
  const inSeason = counts[progress.season - 1];
  if (inSeason && progress.episode >= inSeason) {
    return progress.season < counts.length ? { season: progress.season + 1, episode: 1 } : null;
  }
  return { season: progress.season, episode: progress.episode + 1 };
};
