import type { ZillowCommute, ZillowMatch, ZillowPick, ZillowProperty, ZillowSortKey } from '@/types/zillow';

const METERS_PER_MILE = 1609.344;
const MAX_LISTING_PHOTOS = 12;

// Scraped numbers arrive as display strings ("$2,595/mo", "1,530") even where the type says number
export const parseListingNumber = (value: string | number | null | undefined): number | null => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (!value) return null;
  const num = parseFloat(value.replace(/[^0-9.]+/g, ''));
  return Number.isFinite(num) ? num : null;
};

export const formatRent = (price: string): string => {
  const rent = parseListingNumber(price);
  return rent === null ? price : `$${rent.toLocaleString('en-US')}`;
};

export const formatDriveTime = (seconds: number): string => {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
};

export const formatMiles = (meters: number): string => `${(meters / METERS_PER_MILE).toFixed(1)} mi`;

export const formatCommute = (commute: ZillowCommute): string =>
  `${formatDriveTime(commute.durationSeconds)} · ${formatMiles(commute.distanceMeters)}`;

export const getCommuteRange = (properties: ZillowProperty[]): { min: number; max: number } | null => {
  const durations = properties.flatMap(p => (p.commute ? [p.commute.durationSeconds] : []));
  if (durations.length === 0) return null;
  return { min: Math.min(...durations), max: Math.max(...durations) };
};

export const formatCommuteRange = (range: { min: number; max: number }): string => {
  const min = formatDriveTime(range.min);
  const max = formatDriveTime(range.max);
  return min === max ? min : `${min.replace(/ min$/, '')}–${max}`;
};

// Cover photo first, then the gallery without repeating it
export const getListingPhotos = (property: ZillowProperty): string[] => {
  const cover = property.image ? [property.image] : [];
  const coverHash = property.image?.match(/\/fp\/([0-9a-f]+)-/)?.[1];
  const gallery = (property.images ?? []).filter(image => image.hash !== coverHash).map(image => image.url);
  return [...cover, ...gallery].slice(0, MAX_LISTING_PHOTOS);
};

// Scraped dates look like "Fri Jan 1 2027"; dates on or before today read as available now
export const formatAvailability = (availableDate: string | null | undefined, now = new Date()): string | null => {
  if (!availableDate || availableDate.trim() === '' || availableDate.trim().toUpperCase() === 'N/A') return null;
  const date = new Date(availableDate);
  if (Number.isNaN(date.getTime())) return availableDate;

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (date <= today) return 'Available Now';

  const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  if (date.getFullYear() !== now.getFullYear()) options.year = 'numeric';
  return `Available ${date.toLocaleDateString('en-US', options)}`;
};

// Values that mean "unknown" in the scraped data
export const hasListingValue = (value: string | null | undefined): value is string =>
  !!value && value.trim() !== '' && value.trim().toUpperCase() !== 'N/A';

const sortValue = (property: ZillowProperty, key: ZillowSortKey): number | null => {
  switch (key) {
    case 'commute':
      return property.commute?.durationSeconds ?? null;
    case 'rentAsc':
    case 'rentDesc':
      return parseListingNumber(property.monthlyRent || property.price);
    case 'sqft':
      return parseListingNumber(property.sqft);
    case 'beds':
      return parseListingNumber(property.beds);
  }
};

const DESCENDING_KEYS: ZillowSortKey[] = ['rentDesc', 'sqft', 'beds'];

// Listings missing the sorted value always go last
export const sortListings = (properties: ZillowProperty[], key: ZillowSortKey): ZillowProperty[] => {
  const direction = DESCENDING_KEYS.includes(key) ? -1 : 1;
  return [...properties].sort((a, b) => {
    const aValue = sortValue(a, key);
    const bValue = sortValue(b, key);
    if (aValue === null && bValue === null) return 0;
    if (aValue === null) return 1;
    if (bValue === null) return -1;
    return (aValue - bValue) * direction;
  });
};

// Picks keep their order; one whose home isn't on the page is skipped
export const matchPicks = (picks: ZillowPick[], properties: ZillowProperty[]): ZillowMatch[] =>
  picks.flatMap(pick => {
    const property = properties.find(candidate => candidate.id === pick.id);
    return property ? [{ property, reason: pick.reason }] : [];
  });
