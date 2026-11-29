import { describe, expect, it } from 'vitest';

import {
  displayGameName,
  formatHoursNumber,
  formatLastPlayed,
  formatPlaytime,
  searchLibrary,
  sortLibrary,
  summarizeLibrary
} from './steamLibrary';

const game = (appid: number, name: string, playtime_forever: number, rtime_last_played = 0) => ({
  appid,
  name,
  playtime_forever,
  rtime_last_played
});

describe('steamLibrary', () => {
  it('summarizes playtime, played games, recent time and owned completions', () => {
    const owned = [game(1, 'A', 600), game(2, 'B', 0), game(3, 'C', 90)];
    expect(summarizeLibrary(owned, [{ playtime_2weeks: 30 }, { playtime_2weeks: 45 }], [1, 3, 99])).toEqual({
      totalMinutes: 690,
      gameCount: 2,
      recentMinutes: 75,
      completedCount: 2
    });
  });

  it('formats playtime by size', () => {
    expect(formatPlaytime(45)).toBe('45 min');
    expect(formatPlaytime(60)).toBe('1 h');
    expect(formatPlaytime(252)).toBe('4.2 h');
    expect(formatPlaytime(73_980)).toBe('1,233 h');
    expect(formatHoursNumber(145_860)).toBe('2,431');
  });

  it('formats last played relative to now', () => {
    const now = Date.parse('2026-11-29T17:00:00Z');
    const at = (iso: string) => Date.parse(iso) / 1000;
    expect(formatLastPlayed(0, now)).toBeNull();
    expect(formatLastPlayed(at('2026-11-29T14:00:00Z'), now)).toBe('Today');
    expect(formatLastPlayed(at('2026-11-28T14:00:00Z'), now)).toBe('Yesterday');
    expect(formatLastPlayed(at('2026-11-25T14:00:00Z'), now)).toBe('4 days ago');
    expect(formatLastPlayed(at('2026-10-02T14:00:00Z'), now)).toBe('Oct 2, 2026');
  });

  it('sorts by playtime, last played or name', () => {
    const games = [game(1, 'The Witcher', 100, 5), game(2, 'Hades', 300, 1), game(3, 'Celeste', 200, 9)];
    expect(sortLibrary(games, 'playtime').map(g => g.appid)).toEqual([2, 3, 1]);
    expect(sortLibrary(games, 'recent').map(g => g.appid)).toEqual([3, 1, 2]);
    expect(sortLibrary(games, 'name').map(g => g.appid)).toEqual([3, 2, 1]);
  });

  it('searches names case-insensitively', () => {
    const games = [game(1, 'Hades II', 1), game(2, 'Celeste', 1)];
    expect(searchLibrary(games, '  hades ')).toEqual([games[0]]);
    expect(searchLibrary(games, '')).toEqual(games);
  });

  it('cleans display names', () => {
    expect(displayGameName('Portal™ 2®')).toBe('Portal 2');
    expect(displayGameName('Fallout 3: Game of the Year')).toBe('Fallout 3');
  });
});
