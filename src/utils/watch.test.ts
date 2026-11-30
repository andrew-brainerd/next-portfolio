import { describe, expect, it } from 'vitest';

import type { StreamingOption, WatchListItem } from '../types/watch';
import {
  episodeCounts,
  nextEpisode,
  formatLeavingDate,
  groupByStatus,
  hasLeavingSoon,
  leavingDate,
  progressLabel,
  requiresRental,
  serviceLeavingDates,
  sortWatchItems,
  splitAvailability
} from './watch';

const option = (
  serviceId: string,
  type: StreamingOption['type'],
  extra: Partial<StreamingOption> = {}
): StreamingOption => ({
  service: { id: serviceId, name: serviceId },
  type,
  link: `https://${serviceId}.com/title`,
  ...extra
});

const itemWith = (options: StreamingOption[]): WatchListItem =>
  ({
    id: 'x',
    showType: 'movie',
    status: 'watchlist',
    addedAt: 0,
    updatedAt: 0,
    media: { id: 'x', country: 'us', showType: 'movie', title: 'T', streamingOptions: options }
  }) as WatchListItem;

describe('splitAvailability', () => {
  it('puts subscription options on my services into primary', () => {
    const { primary, more } = splitAvailability(
      [option('netflix', 'subscription'), option('max', 'subscription')],
      ['netflix']
    );

    expect(primary.map(o => o.service.id)).toEqual(['netflix']);
    expect(more.map(o => o.service.id)).toEqual(['max']);
  });

  it('treats rent/buy on my service as "more options", not watch-now', () => {
    const { primary, more } = splitAvailability([option('netflix', 'rent'), option('netflix', 'buy')], ['netflix']);

    expect(primary).toHaveLength(0);
    expect(more).toHaveLength(2);
  });

  it('includes free options on my services in primary', () => {
    const { primary } = splitAvailability([option('tubi', 'free')], ['tubi']);
    expect(primary).toHaveLength(1);
  });

  it('dedupes primary to one option per service', () => {
    const { primary } = splitAvailability(
      [option('netflix', 'subscription', { quality: 'hd' }), option('netflix', 'subscription', { quality: 'uhd' })],
      ['netflix']
    );

    expect(primary).toHaveLength(1);
    expect(primary[0].quality).toBe('hd');
  });

  it('puts everything in more when no services are configured', () => {
    const { primary, more } = splitAvailability([option('netflix', 'subscription')], []);
    expect(primary).toHaveLength(0);
    expect(more).toHaveLength(1);
  });
});

describe('groupByStatus', () => {
  it('buckets items by their status', () => {
    const items = [
      { id: 'a', status: 'watching' },
      { id: 'b', status: 'watchlist' },
      { id: 'c', status: 'watching' },
      { id: 'd', status: 'dropped' }
    ] as WatchListItem[];

    const groups = groupByStatus(items);

    expect(groups.watching.map(i => i.id)).toEqual(['a', 'c']);
    expect(groups.watchlist.map(i => i.id)).toEqual(['b']);
    expect(groups.dropped.map(i => i.id)).toEqual(['d']);
    expect(groups.completed).toEqual([]);
  });
});

describe('hasLeavingSoon', () => {
  it('is true when any option is expiring soon', () => {
    expect(hasLeavingSoon([option('netflix', 'subscription', { expiresSoon: true })])).toBe(true);
    expect(hasLeavingSoon([option('netflix', 'subscription')])).toBe(false);
    expect(hasLeavingSoon([])).toBe(false);
  });
});

describe('requiresRental', () => {
  it('is true when every option is rent or buy', () => {
    expect(requiresRental(itemWith([option('apple', 'rent'), option('amazon', 'buy')]))).toBe(true);
  });

  it('is false when a subscription option exists', () => {
    expect(requiresRental(itemWith([option('apple', 'rent'), option('netflix', 'subscription')]))).toBe(false);
  });

  it('is false when availability is unknown (no options)', () => {
    expect(requiresRental(itemWith([]))).toBe(false);
  });
});

describe('sorting and labels', () => {
  const titled = (
    id: string,
    title: string,
    extra: Partial<WatchListItem> = {},
    options: StreamingOption[] = []
  ): WatchListItem =>
    ({
      id,
      showType: 'movie',
      status: 'watchlist',
      addedAt: 0,
      updatedAt: 0,
      ...extra,
      media: { id, country: 'us', showType: 'movie', title, streamingOptions: options, year: extra.addedAt }
    }) as WatchListItem;

  const leaving = (expiresOn: number) => option('netflix', 'subscription', { expiresSoon: true, expiresOn });

  it('finds the earliest leaving date among watch-now options only', () => {
    const item = titled('a', 'A', {}, [
      leaving(300),
      leaving(200),
      option('max', 'subscription', { expiresSoon: true, expiresOn: 100 })
    ]);
    expect(leavingDate(item, ['netflix'])).toBe(200);
    expect(leavingDate(titled('b', 'B'), ['netflix'])).toBeNull();
  });

  it('keys leaving dates by service, so a second listing on the same service still counts', () => {
    const item = titled('a', 'A', {}, [option('netflix', 'subscription'), leaving(400)]);
    expect(serviceLeavingDates(item, ['netflix'])).toEqual(new Map([['netflix', 400]]));
  });

  it('puts leaving-soon titles first, soonest first, then recently updated', () => {
    const items = [
      titled('old', 'Old', { updatedAt: 1 }),
      titled('later', 'Later', {}, [leaving(500)]),
      titled('new', 'New', { updatedAt: 9 }),
      titled('soon', 'Soon', {}, [leaving(100)])
    ];
    expect(sortWatchItems(items, 'leaving', ['netflix']).map(i => i.id)).toEqual(['soon', 'later', 'new', 'old']);
  });

  it('sorts by title ignoring a leading "The", by added date and by release year', () => {
    const items = [
      titled('s', 'The Sopranos', { addedAt: 2001 }),
      titled('r', 'Rick and Morty', { addedAt: 2013 }),
      titled('a', 'Arcane', { addedAt: 2021 })
    ];
    expect(sortWatchItems(items, 'title', []).map(i => i.id)).toEqual(['a', 'r', 's']);
    expect(sortWatchItems(items, 'added', []).map(i => i.id)).toEqual(['a', 'r', 's']);
    expect(sortWatchItems(items, 'year', []).map(i => i.id)).toEqual(['a', 'r', 's']);
  });

  it('labels progress and leaving dates', () => {
    expect(progressLabel(titled('x', 'X', { progress: { season: 2, episode: 5, updatedAt: 0 } }))).toBe('S2 · E5');
    expect(progressLabel(titled('x', 'X'))).toBeNull();
    expect(formatLeavingDate(Date.UTC(2026, 0, 5) / 1000)).toBe('Jan 5');
  });
});

describe('episode progress', () => {
  const counts = [10, 8];

  it('starts at S1 E1', () => {
    expect(nextEpisode(undefined, counts)).toEqual({ season: 1, episode: 1 });
  });

  it('steps within a season and rolls into the next one', () => {
    expect(nextEpisode({ season: 1, episode: 4 }, counts)).toEqual({ season: 1, episode: 5 });
    expect(nextEpisode({ season: 1, episode: 10 }, counts)).toEqual({ season: 2, episode: 1 });
  });

  it('ends after the last known episode', () => {
    expect(nextEpisode({ season: 2, episode: 8 }, counts)).toBeNull();
  });

  it('keeps counting when the season sizes are unknown', () => {
    expect(nextEpisode({ season: 3, episode: 2 }, counts)).toEqual({ season: 3, episode: 3 });
    expect(nextEpisode({ season: 1, episode: 12 }, [])).toEqual({ season: 1, episode: 13 });
  });

  it('reads season sizes from the media', () => {
    const item = {
      media: { seasons: [{ episodes: [{}, {}] }, { episodes: [{}] }] }
    } as unknown as WatchListItem;
    expect(episodeCounts(item)).toEqual([2, 1]);
  });
});
