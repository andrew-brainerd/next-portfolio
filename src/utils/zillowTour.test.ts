import { describe, it, expect } from 'vitest';
import type { TourDrives, TourSettings, ZillowProperty } from '@/types/zillow';
import {
  appleMapsLink,
  directionsLinks,
  formatClock,
  formatDuration,
  formatTourDate,
  minutesToTime,
  planTour,
  timeToMinutes,
  topHomes,
  tourChecklist
} from '@/utils/zillowTour';

const home = (id: string, overrides: Partial<ZillowProperty> = {}): ZillowProperty =>
  ({ id, address: `1 ${id} Main St`, monthlyRent: '$2,000/mo', rank: null, ...overrides }) as ZillowProperty;

// Homes on a line, 10 minutes apart; the start sits next to "a"
const line = (ids: string[], start = false): TourDrives => {
  const points = [...ids, ...(start ? ['start'] : [])];
  const position = (point: string) => (point === 'start' ? -1 : ids.indexOf(point));
  return {
    points,
    seconds: points.map(from => points.map(to => Math.abs(position(from) - position(to)) * 600))
  };
};

const settings = (overrides: Partial<TourSettings> = {}): TourSettings => ({
  viewMinutes: 30,
  days: [
    { date: '2026-12-11', start: '09:00', end: '11:00' },
    { date: '2026-12-12', start: '09:00', end: '11:00' }
  ],
  skipped: [],
  ...overrides
});

describe('time helpers', () => {
  it('reads and formats clock times and durations', () => {
    expect(timeToMinutes('09:30')).toBe(570);
    expect(timeToMinutes('25:00')).toBeNull();
    expect(timeToMinutes('nope')).toBeNull();
    expect(formatClock(570)).toBe('9:30 AM');
    expect(formatClock(12 * 60)).toBe('12:00 PM');
    expect(formatClock(17 * 60 + 5)).toBe('5:05 PM');
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(60)).toBe('1 hr');
    expect(formatDuration(95)).toBe('1 hr 35 min');
    expect(formatTourDate('2026-12-11')).toBe('Friday, Dec 11');
    expect(minutesToTime(9 * 60 + 5)).toBe('09:05');
    expect(minutesToTime(17 * 60 + 30)).toBe('17:30');
  });
});

describe('topHomes', () => {
  it('takes the ten best-ranked homes still in, best first', () => {
    const homes = [
      ...Array.from({ length: 12 }, (_, i) => home(`r${i + 1}`, { rank: i + 1 })),
      home('unranked'),
      home('gone', { rank: 0.5, hidden: true })
    ].reverse();
    expect(topHomes(homes).map(h => h.id)).toEqual(['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8', 'r9', 'r10']);
    expect(topHomes(homes, ['r2']).at(-1)?.id).toBe('r11');
  });

  it('lets a home with no street address make room for the next one', () => {
    const homes = Array.from({ length: 11 }, (_, i) =>
      home(`r${i + 1}`, { rank: i + 1, ...(i === 6 ? { address: '--, Madison, WI 53718' } : {}) })
    );
    const top = topHomes(homes).map(h => h.id);
    expect(top).not.toContain('r7');
    expect(top.at(-1)).toBe('r11');
  });
});

describe('tourChecklist', () => {
  it('lists the ranked homes down to the tenth one still in', () => {
    const homes = [...Array.from({ length: 13 }, (_, i) => home(`r${i + 1}`, { rank: i + 1 })), home('unranked')];
    expect(tourChecklist(homes)).toHaveLength(10);
    const unaddressed = homes.map(h => (h.id === 'r3' ? { ...h, address: '--, Madison' } : h));
    expect(tourChecklist(unaddressed)).toHaveLength(11);
    expect(tourChecklist(homes, ['r1', 'r4']).map(h => h.id)).toEqual(
      ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8', 'r9', 'r10', 'r11', 'r12']
    );
  });
});

describe('planTour', () => {
  const ranked = (ids: string[]) => ids.map((id, i) => home(id, { rank: i + 1 }));
  const allDay = (overrides: Partial<TourSettings> = {}) =>
    settings({
      days: [
        { date: '2026-12-11', start: '09:00', end: '17:00' },
        { date: '2026-12-12', start: '09:00', end: '17:00' }
      ],
      ...overrides
    });
  const ids = (plan: ReturnType<typeof planTour>) => plan.days.map(day => day.stops.map(s => s.property.id));

  it('sees the top five on the first day and the next five on the second', () => {
    const letters = 'abcdefghijkl'.split('');
    const homes = [...ranked(letters), home('unranked')];
    const plan = planTour(homes, line([...letters, 'unranked']), allDay());
    expect(ids(plan)).toEqual([
      ['a', 'b', 'c', 'd', 'e'],
      ['f', 'g', 'h', 'i', 'j']
    ]);
    expect(plan.days[0].stops.map(s => [s.arrive, s.leave, s.driveMinutes])).toEqual([
      [540, 570, 0],
      [580, 610, 10],
      [620, 650, 10],
      [660, 690, 10],
      [700, 730, 10]
    ]);
  });

  it('visits in driving order, not rank order', () => {
    const homes = [home('c', { rank: 1 }), home('a', { rank: 2 }), home('b', { rank: 3 })];
    const plan = planTour(homes, line(['a', 'b', 'c']), allDay());
    // Either direction along the line is just as short
    expect(plan.days[0].stops.map(s => s.property.id).join('')).toMatch(/^(abc|cba)$/);
  });

  it('keeps a long day whole and lets it finish late', () => {
    const plan = planTour(ranked(['a', 'b', 'c', 'd', 'e']), line(['a', 'b', 'c', 'd', 'e']), settings());
    expect(ids(plan)[0]).toHaveLength(5);
    expect(plan.days[0].finishMinutes).toBeGreaterThan(plan.days[0].endMinutes);
  });

  it('sees a booked home on its day at its time, even outside the top, and routes the rest around it', () => {
    const homes = [...ranked(['a', 'b', 'c']), home('d')];
    const bookings = { '1 d Main St': { date: '2026-12-11', time: '11:00', note: 'Ask for Pat' } };
    const plan = planTour(homes, line(['a', 'b', 'c', 'd']), allDay(), bookings);
    const day = plan.days[0];
    const booked = day.stops.find(s => s.property.id === 'd')!;
    expect(booked.arrive).toBe(660);
    expect(booked.booking?.note).toBe('Ask for Pat');
    expect(day.stops.map(s => s.property.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(booked.waitMinutes).toBe(0);
  });

  it('moves a booked home to its booked day and keeps its booked time even when the stop before runs over', () => {
    const homes = ranked(['a', 'b', 'c']);
    const bookings = {
      '1 a Main St': { date: '2026-12-12', time: '09:00', note: '' },
      '1 b Main St': { date: '2026-12-12', time: '09:05', note: '' }
    };
    const plan = planTour(homes, line(['a', 'b', 'c']), allDay(), bookings);
    expect(ids(plan)).toEqual([['c'], ['a', 'b']]);
    // a ends at 9:30, 25 minutes past b's booked 9:05, but b still shows at its booked time
    expect(plan.days[1].stops.map(s => [s.property.id, s.arrive])).toEqual([
      ['a', 540],
      ['b', 545]
    ]);
  });

  it('starts and ends at the hotel and waits there instead of at the first booked home', () => {
    const homes = ranked(['a', 'b']);
    const bookings = { '1 a Main St': { date: '2026-12-11', time: '09:30', note: '' } };
    const plan = planTour(homes, line(['a', 'b'], true), allDay(), bookings);
    const [day] = plan.days;
    expect(day.stops[0]).toMatchObject({ arrive: 570, waitMinutes: 0, driveMinutes: 10 });
    expect(day.returnDriveMinutes).toBe(20);
    expect(day.finishMinutes).toBe(570 + 30 + 10 + 30 + 20);
  });

  it('fits a free home in before a booking when there’s time', () => {
    const homes = ranked(['a', 'b']);
    const bookings = { '1 a Main St': { date: '2026-12-11', time: '10:00', note: '' } };
    const plan = planTour(homes, line(['a', 'b'], true), allDay(), bookings);
    expect(plan.days[0].stops.map(s => [s.property.id, s.arrive])).toEqual([
      ['b', 560],
      ['a', 600]
    ]);
  });

  it('lists homes booked for another day, and top homes with no street address', () => {
    const homes = [...ranked(['a', 'b']), home('x', { rank: 3, address: '--, Madison, WI 53718' })];
    const bookings = { '1 b Main St': { date: '2026-12-25', time: '10:00', note: '' } };
    const plan = planTour(homes, line(['a', 'b']), allDay(), bookings);
    expect(plan.leftOver.map(h => h.id)).toEqual(['b']);
    expect(plan.noAddress.map(h => h.id)).toEqual(['x']);
    expect(ids(plan)).toEqual([['a'], []]);
  });

  it('fills the second day past a top home with no street address', () => {
    const letters = 'abcdefghijk'.split('');
    const homes = letters.map((id, i) => home(id, { rank: i + 1, ...(id === 'g' ? { address: '--, Madison' } : {}) }));
    const plan = planTour(homes, line(letters.filter(id => id !== 'g')), allDay());
    expect(ids(plan)[1]).toEqual(['f', 'h', 'i', 'j', 'k']);
    expect(plan.noAddress.map(h => h.id)).toEqual(['g']);
  });

  it('never routes through a pair Google found no route for when it can avoid it', () => {
    const drives = line(['a', 'b', 'c']);
    drives.seconds[0][1] = null;
    drives.seconds[1][0] = null;
    const plan = planTour(ranked(['a', 'b', 'c']), drives, allDay());
    expect(ids(plan)[0].join('')).toMatch(/^(acb|bca)$/);
  });
});

describe('directionsLinks', () => {
  it('gives one link for a short day and splits a long one at a shared stop', () => {
    expect(directionsLinks(['A'])).toEqual([]);
    const [one] = directionsLinks(['A', 'B', 'C']);
    const params = new URL(one).searchParams;
    expect([params.get('origin'), params.get('waypoints'), params.get('destination')]).toEqual(['A', 'B', 'C']);

    const stops = Array.from({ length: 13 }, (_, i) => `S${i}`);
    const links = directionsLinks(stops).map(link => new URL(link).searchParams);
    expect(links).toHaveLength(2);
    expect(links[0].get('destination')).toBe('S10');
    expect(links[0].get('waypoints')?.split('|')).toHaveLength(9);
    expect(links[1].get('origin')).toBe('S10');
    expect(links[1].get('destination')).toBe('S12');
  });
});

describe('appleMapsLink', () => {
  it('gives driving directions from one address to the next', () => {
    const params = new URL(appleMapsLink('1 A St', '2 B St')).searchParams;
    expect([params.get('saddr'), params.get('daddr'), params.get('dirflg')]).toEqual(['1 A St', '2 B St', 'd']);
  });
});
