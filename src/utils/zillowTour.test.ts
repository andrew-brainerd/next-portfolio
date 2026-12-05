import { describe, it, expect } from 'vitest';
import type { TourDrives, TourSettings, ZillowProperty } from '@/types/zillow';
import {
  appleMapsLink,
  directionsLinks,
  formatClock,
  formatDuration,
  formatTourDate,
  planTour,
  timeToMinutes,
  tourOrder
} from '@/utils/zillowTour';

const home = (id: string, overrides: Partial<ZillowProperty> = {}): ZillowProperty =>
  ({ id, address: `${id} Main St`, monthlyRent: '$2,000/mo', rank: null, ...overrides }) as ZillowProperty;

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
  });
});

describe('tourOrder', () => {
  it('puts ranked homes first, best first, and homes over the rent limit last', () => {
    const homes = [
      home('pricey', { monthlyRent: '$3,500/mo' }),
      home('plain'),
      home('second', { rank: 2 }),
      home('first', { rank: 1 })
    ];
    expect(tourOrder(homes).map(h => h.id)).toEqual(['first', 'second', 'plain', 'pricey']);
  });
});

describe('planTour', () => {
  it('fills the first day with the best homes and the second with the rest', () => {
    const homes = ['a', 'b', 'c', 'd', 'e', 'f'].map(id => home(id));
    // 2 hours: three 30-minute visits and two 10-minute drives fit, a fourth doesn't
    const plan = planTour(homes, line(homes.map(h => h.id)), settings());
    expect(plan.days[0].stops.map(s => s.property.id)).toEqual(['a', 'b', 'c']);
    expect(plan.days[1].stops.map(s => s.property.id)).toEqual(['d', 'e', 'f']);
    expect(plan.leftOver).toEqual([]);
    expect(plan.days[0].stops.map(s => [s.arrive, s.leave, s.driveMinutes])).toEqual([
      [540, 570, 0],
      [580, 610, 10],
      [620, 650, 10]
    ]);
    expect(plan.days[0].finishMinutes).toBe(650);
  });

  it('visits in driving order, not rank order', () => {
    const homes = [home('c', { rank: 1 }), home('a', { rank: 2 }), home('b', { rank: 3 })];
    const plan = planTour(homes, line(['a', 'b', 'c']), settings());
    // Either direction along the line is just as short
    expect(plan.days[0].stops.map(s => s.property.id).join('')).toMatch(/^(abc|cba)$/);
  });

  it('counts the drives from and back to the start', () => {
    const homes = ['a', 'b', 'c'].map(id => home(id));
    const plan = planTour(homes, line(['a', 'b', 'c'], true), settings());
    const [day] = plan.days;
    expect(day.stops.map(s => s.property.id)).toEqual(['a', 'b']);
    expect(day.stops[0].arrive).toBe(550);
    expect(day.returnDriveMinutes).toBe(20);
    expect(day.driveMinutes).toBe(40);
    expect(day.finishMinutes).toBe(640);
  });

  it('leaves out skipped homes and lists homes that fit nowhere or have no address', () => {
    const homes = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'x'].map(id => home(id));
    const plan = planTour(homes, line(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']), settings({ skipped: ['b'] }));
    const seen = plan.days.flatMap(day => day.stops.map(s => s.property.id));
    expect(seen).not.toContain('b');
    expect(plan.leftOver.map(h => h.id)).toEqual(['h']);
    expect(plan.noAddress.map(h => h.id)).toEqual(['x']);
  });

  it('never routes through a pair Google found no route for', () => {
    const drives = line(['a', 'b']);
    drives.seconds[0][1] = null;
    drives.seconds[1][0] = null;
    const plan = planTour([home('a'), home('b')], drives, settings());
    expect(plan.days.map(day => day.stops.map(s => s.property.id))).toEqual([['a'], ['b']]);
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
