import { ZILLOW_RENT_LIMIT } from '@/constants/zillow';
import type { TourDay, TourDrives, TourPlan, TourSettings, TourStop, ZillowProperty } from '@/types/zillow';
import { parseListingNumber } from '@/utils/zillow';

// Tour planner (docs/specs/zillow-tour.md ZT-3)

const MAPS_DIRECTIONS = 'https://www.google.com/maps/dir/';
const APPLE_MAPS = 'https://maps.apple.com/';
// Google Maps directions links take at most 9 stops between the start and the end
const MAPS_MAX_WAYPOINTS = 9;

export const timeToMinutes = (time: string): number | null => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!match) return null;
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  return minutes < 24 * 60 ? minutes : null;
};

export const formatClock = (minutes: number): string => {
  const hours = Math.floor(minutes / 60) % 24;
  const mins = String(Math.round(minutes % 60)).padStart(2, '0');
  return `${hours % 12 || 12}:${mins} ${hours < 12 ? 'AM' : 'PM'}`;
};

export const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins} min`;
  return mins === 0 ? `${hours} hr` : `${hours} hr ${mins} min`;
};

export const formatTourDate = (date: string): string =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  });

const isOverRent = (property: ZillowProperty) => {
  const rent = parseListingNumber(property.monthlyRent || property.price);
  return rent !== null && rent > ZILLOW_RENT_LIMIT;
};

/** Ranked homes first, best first, then unranked ones, with homes over the rent limit last in each group. */
export const tourOrder = (properties: ZillowProperty[]): ZillowProperty[] =>
  properties
    .map((property, index) => ({ property, index }))
    .sort(
      (a, b) =>
        (a.property.rank ?? Infinity) - (b.property.rank ?? Infinity) ||
        Number(isOverRent(a.property)) - Number(isOverRent(b.property)) ||
        a.index - b.index
    )
    .map(({ property }) => property);

/**
 * Which homes to see on each day, in what order and when. Days are filled in turn: each takes the remaining homes in
 * `ordered` order by cheapest insertion while the day still fits, then its route is shortened and the rest retried.
 */
export const planTour = (ordered: ZillowProperty[], drives: TourDrives, settings: TourSettings): TourPlan => {
  const indexOf = new Map(drives.points.map((point, index) => [point, index]));
  const start = indexOf.get('start') ?? null;
  const drive = (from: number, to: number) => {
    const seconds = drives.seconds[from]?.[to];
    return seconds === null || seconds === undefined ? Infinity : Math.ceil(seconds / 60);
  };
  const length = (route: number[]) => {
    if (route.length === 0) return 0;
    let total = route.length * settings.viewMinutes;
    for (let i = 1; i < route.length; i++) total += drive(route[i - 1], route[i]);
    if (start !== null) total += drive(start, route[0]) + drive(route[route.length - 1], start);
    return total;
  };

  const skipped = new Set(settings.skipped);
  const wanted = ordered.filter(property => !skipped.has(property.id));
  const noAddress = wanted.filter(property => !indexOf.has(property.id));
  let remaining = wanted.filter(property => indexOf.has(property.id));

  const insertAll = (route: number[], window: number) => {
    const left: ZillowProperty[] = [];
    for (const property of remaining) {
      const point = indexOf.get(property.id)!;
      let best: number[] | null = null;
      // From the end, so ties keep the earlier homes first
      for (let at = route.length; at >= 0; at--) {
        const candidate = [...route.slice(0, at), point, ...route.slice(at)];
        if (length(candidate) <= window && (!best || length(candidate) < length(best))) best = candidate;
      }
      if (best) route.splice(0, route.length, ...best);
      else left.push(property);
    }
    remaining = left;
  };

  const twoOpt = (route: number[]) => {
    let improved = true;
    while (improved) {
      improved = false;
      for (let i = 0; i < route.length - 1; i++) {
        for (let j = i + 1; j < route.length; j++) {
          const candidate = [...route.slice(0, i), ...route.slice(i, j + 1).reverse(), ...route.slice(j + 1)];
          if (length(candidate) < length(route)) {
            route.splice(0, route.length, ...candidate);
            improved = true;
          }
        }
      }
    }
  };

  const byPoint = new Map(wanted.map(property => [indexOf.get(property.id), property]));

  const days: TourDay[] = settings.days.map(day => {
    const dayStart = timeToMinutes(day.start) ?? 9 * 60;
    const dayEnd = timeToMinutes(day.end) ?? 17 * 60;
    const route: number[] = [];
    insertAll(route, dayEnd - dayStart);
    twoOpt(route);
    insertAll(route, dayEnd - dayStart);

    const stops: TourStop[] = [];
    let clock = dayStart;
    let driveMinutes = 0;
    route.forEach((point, i) => {
      const before = i === 0 ? (start === null ? 0 : drive(start, point)) : drive(route[i - 1], point);
      clock += before;
      driveMinutes += before;
      stops.push({ property: byPoint.get(point)!, arrive: clock, leave: clock + settings.viewMinutes, driveMinutes: before });
      clock += settings.viewMinutes;
    });
    const returnDriveMinutes = start !== null && route.length > 0 ? drive(route[route.length - 1], start) : 0;

    return {
      date: day.date,
      startMinutes: dayStart,
      endMinutes: dayEnd,
      stops,
      returnDriveMinutes,
      driveMinutes: driveMinutes + returnDriveMinutes,
      finishMinutes: clock + returnDriveMinutes
    };
  });

  return { days, leftOver: remaining, noAddress };
};

/** Google Maps driving directions through the addresses in order, split into links of at most 9 stops between. */
export const directionsLinks = (addresses: string[]): string[] => {
  if (addresses.length < 2) return [];
  const links: string[] = [];
  const size = MAPS_MAX_WAYPOINTS + 2;
  for (let from = 0; from < addresses.length - 1; from += size - 1) {
    const part = addresses.slice(from, from + size);
    const params = new URLSearchParams({
      api: '1',
      origin: part[0],
      destination: part[part.length - 1],
      travelmode: 'driving'
    });
    if (part.length > 2) params.set('waypoints', part.slice(1, -1).join('|'));
    links.push(`${MAPS_DIRECTIONS}?${params.toString()}`);
  }
  return links;
};

/** Apple Maps driving directions for one leg; Apple Maps links take no stops in between. */
export const appleMapsLink = (from: string, to: string): string =>
  `${APPLE_MAPS}?${new URLSearchParams({ saddr: from, daddr: to, dirflg: 'd' }).toString()}`;
