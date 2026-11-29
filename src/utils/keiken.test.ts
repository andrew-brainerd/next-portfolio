import { describe, expect, it } from 'vitest';

import type { Experience } from '@/types/keiken';
import {
  filterExperiences,
  formatExperienceDate,
  groupCover,
  groupStats,
  joinExperienceDate,
  mapsUrl,
  pickRandom,
  sortExperiences,
  splitExperienceDate
} from './keiken';

const experience = (overrides: Partial<Experience>): Experience => ({
  experienceId: overrides.title ?? 'x',
  experienceGroupId: 'g',
  status: 'done',
  title: 'x',
  category: '',
  rating: null,
  ratings: {},
  date: '',
  location: '',
  link: '',
  description: '',
  notes: '',
  photos: [],
  createdBy: 'u',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides
});

describe('keiken utils', () => {
  it('formats structured and legacy dates', () => {
    expect(formatExperienceDate('2026-11')).toBe('Nov 2026');
    expect(formatExperienceDate('2026-02-04')).toBe('Feb 4, 2026');
    expect(formatExperienceDate('Summer 2024')).toBe('Summer 2024');
    expect(formatExperienceDate('')).toBe('');
  });

  it('splits and joins dates for the editor', () => {
    expect(splitExperienceDate('2026-02-04')).toEqual({ month: '2026-02', day: '4' });
    expect(splitExperienceDate('2026-02')).toEqual({ month: '2026-02', day: '' });
    expect(splitExperienceDate('Summer')).toEqual({ month: '', day: '' });
    expect(joinExperienceDate('2026-02', '4')).toBe('2026-02-04');
    expect(joinExperienceDate('2026-02', '')).toBe('2026-02');
    expect(joinExperienceDate('2026-02', '40')).toBe('2026-02');
    expect(joinExperienceDate('', '4')).toBe('');
  });

  it('summarizes a group', () => {
    const stats = groupStats([
      experience({ title: 'a', category: 'Restaurant', rating: 4, updatedAt: '2026-03-01' }),
      experience({ title: 'b', category: 'Restaurant', rating: 5 }),
      experience({ title: 'c', category: 'Show', rating: null }),
      experience({ title: 'd', status: 'wishlist', category: 'Trip', updatedAt: '2026-05-01' })
    ]);
    expect(stats).toEqual({
      done: 3,
      wishlist: 1,
      averageRating: 4.5,
      topCategory: 'Restaurant',
      lastActivity: '2026-05-01'
    });
    expect(groupStats([])).toEqual({
      done: 0,
      wishlist: 0,
      averageRating: null,
      topCategory: null,
      lastActivity: null
    });
  });

  it('filters by status, category and search text', () => {
    const list = [
      experience({ title: 'Sushi Kaito', category: 'Restaurant', location: 'Ann Arbor' }),
      experience({ title: 'Hamilton', category: 'Show' }),
      experience({ title: 'Balloon ride', status: 'wishlist' })
    ];
    expect(filterExperiences(list, { status: 'done', category: null, query: '' })).toHaveLength(2);
    expect(filterExperiences(list, { status: 'done', category: 'Show', query: '' })[0].title).toBe('Hamilton');
    expect(filterExperiences(list, { status: 'done', category: null, query: 'ann arbor' })[0].title).toBe(
      'Sushi Kaito'
    );
    expect(filterExperiences(list, { status: 'wishlist', category: null, query: '' })[0].title).toBe('Balloon ride');
  });

  it('sorts by newest, rating and title', () => {
    const list = [
      experience({ title: 'B', date: '2026-01', rating: 3 }),
      experience({ title: 'A', date: '2026-03-02', rating: 5 }),
      experience({ title: 'C', rating: null, createdAt: '2026-02-10T00:00:00.000Z' })
    ];
    expect(sortExperiences(list, 'newest').map(e => e.title)).toEqual(['A', 'C', 'B']);
    expect(sortExperiences(list, 'rating').map(e => e.title)).toEqual(['A', 'B', 'C']);
    expect(sortExperiences(list, 'title').map(e => e.title)).toEqual(['A', 'B', 'C']);
  });

  it('builds a maps link', () => {
    expect(mapsUrl('Ann Arbor, MI')).toBe('https://www.google.com/maps/search/?api=1&query=Ann%20Arbor%2C%20MI');
  });

  it('picks a random item without repeating the last pick', () => {
    const items = [experience({ title: 'a' }), experience({ title: 'b' }), experience({ title: 'c' })];
    expect(pickRandom(items, null, () => 0)?.title).toBe('a');
    expect(pickRandom(items, 'a', () => 0)?.title).toBe('b');
    expect(pickRandom(items, 'a', () => 0.99)?.title).toBe('c');
    expect(pickRandom([items[0]], 'a')?.title).toBe('a');
    expect(pickRandom([])).toBeNull();
  });

  it('uses the newest experience photo as the group cover', () => {
    const photo = (url: string) => [{ photoId: url, url }];
    expect(groupCover([experience({ title: 'a' })])).toBeNull();
    expect(
      groupCover([
        experience({ title: 'a', photos: photo('old'), updatedAt: '2026-01-01' }),
        experience({ title: 'b', photos: photo('new'), updatedAt: '2026-05-01' }),
        experience({ title: 'c', updatedAt: '2026-09-01' })
      ])
    ).toBe('new');
  });
});
