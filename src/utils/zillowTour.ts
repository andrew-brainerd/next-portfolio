import { ZILLOW_TOUR_FIRST_DAY, ZILLOW_TOUR_TOP } from '@/constants/zillow';
import type {
  TourBookings,
  TourDay,
  TourDrives,
  TourPlan,
  TourSettings,
  TourStop,
  ZillowProperty
} from '@/types/zillow';
import { hasStreetAddress } from '@/utils/zillow';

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

/** Minutes after midnight as a 24-hour HH:MM time, for time inputs. */
export const minutesToTime = (minutes: number): string => {
  const total = Math.round(minutes) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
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

/**
 * Our best-ranked homes that are still in, best first: the ones the tour covers. A skipped home, or one with no street
 * address to drive to, makes room for the next.
 */
export const topHomes = (properties: ZillowProperty[], skipped: string[] = []): ZillowProperty[] =>
  properties
    .filter(
      property =>
        property.rank != null &&
        !property.hidden &&
        !skipped.includes(property.id) &&
        hasStreetAddress(property.address)
    )
    .sort((a, b) => a.rank! - b.rank! || a.address.localeCompare(b.address))
    .slice(0, ZILLOW_TOUR_TOP);

/** Ranked homes for the checklist, best first: enough that the top ten are still there after the skipped ones. */
export const tourChecklist = (properties: ZillowProperty[], skipped: string[] = []): ZillowProperty[] => {
  const ranked = properties
    .filter(property => property.rank != null && !property.hidden)
    .sort((a, b) => a.rank! - b.rank! || a.address.localeCompare(b.address));
  const list: ZillowProperty[] = [];
  let kept = 0;
  for (const property of ranked) {
    if (kept >= ZILLOW_TOUR_TOP) break;
    list.push(property);
    if (!skipped.includes(property.id) && hasStreetAddress(property.address)) kept++;
  }
  return list;
};

/**
 * Which homes to see on each day, in what order and when. The tour covers our top homes: the first few on day one and
 * the rest on day two. A booked home is seen on its booked day at its booked time, even outside the top. Each day's
 * route is built around its booked times by cheapest insertion, then shortened; a day that runs long keeps its homes
 * and finishes late rather than dropping one.
 */
export const planTour = (
  properties: ZillowProperty[],
  drives: TourDrives,
  settings: TourSettings,
  bookings: TourBookings = {}
): TourPlan => {
  const indexOf = new Map(drives.points.map((point, index) => [point, index]));
  const start = indexOf.get('start') ?? null;
  const drive = (from: number, to: number) => {
    const seconds = drives.seconds[from]?.[to];
    return seconds === null || seconds === undefined ? Infinity : Math.ceil(seconds / 60);
  };

  const skipped = new Set(settings.skipped);
  const top = topHomes(properties, settings.skipped);
  const topIds = new Set(top.map(property => property.id));
  const bookedOutside = properties.filter(
    property => bookings[property.address] && !topIds.has(property.id) && !skipped.has(property.id) && !property.hidden
  );
  const wanted = [...top, ...bookedOutside];
  // Ranked within the top but with no street address: listed so they aren't forgotten
  const cutoff = top.length === ZILLOW_TOUR_TOP ? top[top.length - 1].rank! : Infinity;
  const unaddressed = properties.filter(
    property =>
      property.rank != null &&
      property.rank <= cutoff &&
      !property.hidden &&
      !skipped.has(property.id) &&
      !hasStreetAddress(property.address)
  );
  const noAddress = [...unaddressed, ...wanted.filter(property => !indexOf.has(property.id))];

  const leftOver: ZillowProperty[] = [];
  const byDay: ZillowProperty[][] = settings.days.map(() => []);
  wanted
    .filter(property => indexOf.has(property.id))
    .forEach(property => {
      const booking = bookings[property.address];
      const day = booking
        ? settings.days.findIndex(candidate => candidate.date === booking.date)
        : Math.min(top.indexOf(property) < ZILLOW_TOUR_FIRST_DAY ? 0 : 1, settings.days.length - 1);
      if (day < 0) leftOver.push(property);
      else byDay[day].push(property);
    });

  const days: TourDay[] = settings.days.map((day, dayIndex) => {
    const dayStart = timeToMinutes(day.start) ?? 9 * 60;
    const dayEnd = timeToMinutes(day.end) ?? 17 * 60;

    const schedule = (route: ZillowProperty[]) => {
      const stops: TourStop[] = [];
      let clock = dayStart;
      let previous = start;
      let driveMinutes = 0;
      let lateMinutes = 0;
      for (const property of route) {
        const point = indexOf.get(property.id)!;
        const before = previous === null ? 0 : drive(previous, point);
        clock += before;
        driveMinutes += before;
        const booking = bookings[property.address] ?? null;
        const bookedAt = booking ? timeToMinutes(booking.time) : null;
        const early = bookedAt !== null && clock < bookedAt ? bookedAt - clock : 0;
        // A booked time wins over the plan, even when the stop before runs over
        lateMinutes += bookedAt !== null && clock > bookedAt ? clock - bookedAt : 0;
        if (bookedAt !== null) clock = bookedAt;
        // Early for the first stop just means leaving later
        const waitMinutes = stops.length === 0 ? 0 : early;
        stops.push({
          property,
          arrive: clock,
          leave: clock + settings.viewMinutes,
          driveMinutes: before,
          booking,
          waitMinutes
        });
        clock += settings.viewMinutes;
        previous = point;
      }
      const returnDriveMinutes = start !== null && previous !== null && route.length > 0 ? drive(previous, start) : 0;
      return {
        stops,
        lateMinutes,
        returnDriveMinutes,
        driveMinutes: driveMinutes + returnDriveMinutes,
        finishMinutes: clock + returnDriveMinutes
      };
    };
    // Being late for a booking outweighs any amount of driving
    const cost = (route: ZillowProperty[]) => {
      const result = schedule(route);
      return result.lateMinutes * 1000 + result.finishMinutes;
    };

    const homes = byDay[dayIndex];
    const route = homes
      .filter(property => bookings[property.address])
      .sort((a, b) => (timeToMinutes(bookings[a.address].time) ?? 0) - (timeToMinutes(bookings[b.address].time) ?? 0));
    for (const property of homes.filter(home => !bookings[home.address])) {
      let best: ZillowProperty[] | null = null;
      // From the end, so ties keep the better-ranked homes first
      for (let at = route.length; at >= 0; at--) {
        const candidate = [...route.slice(0, at), property, ...route.slice(at)];
        if (!best || cost(candidate) < cost(best)) best = candidate;
      }
      route.splice(0, route.length, ...best!);
    }

    let improved = true;
    while (improved) {
      improved = false;
      for (let i = 0; i < route.length - 1; i++) {
        for (let j = i + 1; j < route.length; j++) {
          const candidate = [...route.slice(0, i), ...route.slice(i, j + 1).reverse(), ...route.slice(j + 1)];
          if (cost(candidate) < cost(route)) {
            route.splice(0, route.length, ...candidate);
            improved = true;
          }
        }
      }
    }

    const { stops, returnDriveMinutes, driveMinutes, finishMinutes } = schedule(route);
    return {
      date: day.date,
      startMinutes: dayStart,
      endMinutes: dayEnd,
      stops,
      returnDriveMinutes,
      driveMinutes,
      finishMinutes
    };
  });

  return { days, leftOver, noAddress };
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
