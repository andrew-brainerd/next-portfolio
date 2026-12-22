import { ZILLOW_LONG_COMMUTE_MINUTES, ZILLOW_RENT_LIMIT } from '@/constants/zillow';
import type {
  BriefRowKey,
  BriefSpace,
  CompareRow,
  MustHave,
  ZillowBrief,
  ResearchRecords,
  ZillowCommute,
  ZillowDrive,
  ZillowDescriptionGroup,
  ZillowDescriptionKind,
  ZillowDescriptionPoint,
  ZillowFact,
  ZillowMatch,
  ZillowPick,
  ZillowProperty,
  ZillowResearchMap,
  ZillowSortKey,
  ZillowTag,
  ZillowBuilding
} from '@/types/zillow';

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

/** The drive with no traffic to the drive at rush hour, e.g. "16–24 min"; one time when they round the same. */
export const formatCommuteTime = (commute: ZillowCommute): string =>
  formatCommuteRange({
    min: commute.durationSeconds,
    max: Math.max(commute.durationSeconds, commute.rushSeconds ?? 0)
  });

/** A drive with no traffic, e.g. "8 min · 2.3 mi" */
export const formatDrive = (drive: ZillowDrive): string =>
  `${formatDriveTime(drive.durationSeconds)} · ${formatMiles(drive.distanceMeters)}`;

export const COMMUTE_RANGE_HINT = 'No traffic to rush hour (leaving at 8 AM on a weekday)';

export const formatCommute = (commute: ZillowCommute): string =>
  `${formatCommuteTime(commute)} · ${formatMiles(commute.distanceMeters)}`;

/** The shortest drive with no traffic and the longest at rush hour. */
export const getCommuteRange = (properties: ZillowProperty[]): { min: number; max: number } | null => {
  const commutes = properties.flatMap(p => (p.commute ? [p.commute] : []));
  if (commutes.length === 0) return null;
  return {
    min: Math.min(...commutes.map(commute => commute.durationSeconds)),
    max: Math.max(...commutes.map(commute => Math.max(commute.durationSeconds, commute.rushSeconds ?? 0)))
  };
};

export const formatCommuteRange = (range: { min: number; max: number }): string => {
  const min = formatDriveTime(range.min);
  const max = formatDriveTime(range.max);
  return min === max ? min : `${min.replace(/ min$/, '')}–${max}`;
};

/** The id in a Zillow photo URL (https://photos.zillowstatic.com/fp/<id>-<size>.jpg), or null. */
export const photoId = (url: string): string | null => url.match(/\/fp\/([0-9a-f]+)-/)?.[1] ?? null;

// Cover photo first, then the gallery without repeating it; photos we've hidden are left out unless asked for
export const getListingPhotos = (property: ZillowProperty, max = MAX_LISTING_PHOTOS, includeHidden = false): string[] => {
  const cover = property.image ? [property.image] : [];
  const coverHash = property.image ? photoId(property.image) : null;
  const gallery = (property.images ?? []).filter(image => image.hash !== coverHash).map(image => image.url);
  const hidden = new Set(includeHidden ? [] : (property.hiddenPhotos ?? []));
  return [...cover, ...gallery].filter(url => !hidden.has(photoId(url) ?? '')).slice(0, max);
};

/** A card-sized copy of a listing photo: the full one is several times heavier than a card can show. */
export const cardPhoto = (url: string): string =>
  url.replace(/-uncropped_scaled_within_\d+_\d+\.jpg$/, '-cc_ft_768.jpg');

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
    case 'rank':
      return property.rank ?? null;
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

export const isHiddenHome = (property: ZillowProperty, overrides: Record<string, boolean>): boolean =>
  overrides[property.address] ?? !!property.hidden;

// Picks keep their order; one whose home isn't on the page is skipped
export const matchPicks = (picks: ZillowPick[], properties: ZillowProperty[]): ZillowMatch[] =>
  picks.flatMap(pick => {
    const property = properties.find(candidate => candidate.id === pick.id);
    return property ? [{ property, reason: pick.reason }] : [];
  });

// The scraper saves "--" when a listing hides its street address
export const hasStreetAddress = (address: string): boolean => /^\d/.test(address.trim());

// Every home is in Wisconsin and most are in Madison, so links drop the state, ZIP and Madison
export const shortAddress = (address: string): string =>
  address.replace(/,\s*WI\s*\d{5}(-\d{4})?\s*$/, '').replace(/,\s*Madison\s*$/, '');

const toFacts = (entries: [string, string | null | undefined][]): ZillowFact[] =>
  entries.flatMap(([label, value]) => (hasListingValue(value) ? [{ label, value }] : []));

const textOf = (value: unknown): string | null => {
  const text = value === null || value === undefined ? '' : String(value).trim();
  return hasListingValue(text) ? text : null;
};

const rentPerSqft = (property: ZillowProperty): number | null => {
  const rent = parseListingNumber(property.monthlyRent || property.price);
  const sqft = parseListingNumber(property.sqft);
  return rent && sqft ? rent / sqft : null;
};

const formatRentPerSqft = (property: ZillowProperty): string | null => {
  const value = rentPerSqft(property);
  return value === null ? null : `$${value.toFixed(2)}`;
};

const formatCount = (value: string | number | null | undefined): string | null =>
  parseListingNumber(value)?.toLocaleString('en-US') ?? null;

/** Everything the listing says, minus what the page shows on its own (photos, description, amenities). */
export const listingFacts = (property: ZillowProperty): ZillowFact[] =>
  toFacts([
    ['Rent per sqft', formatRentPerSqft(property)],
    ['Type', property.propertyType],
    ['Year built', textOf(property.yearBuilt)],
    ['Lot size', property.lotSize],
    ['Available', formatAvailability(property.availableDate)?.replace(/^Available (?!Now)/, '') ?? null],
    ['Lease', property.leaseTerm],
    ['Deposit', property.deposit],
    ['Pets', property.petsAllowed],
    ['Laundry', property.laundry],
    ['Parking', property.parking],
    ['Heating', property.heating],
    ['Cooling', property.cooling]
  ]);

const titleCase = (text: string): string => text.toLowerCase().replace(/\b[a-z]/g, letter => letter.toUpperCase());

const recordNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;

const recordDollars = (value: unknown): string | null => {
  const amount = recordNumber(value);
  return amount === null ? null : `$${Math.round(amount).toLocaleString('en-US')}`;
};

const recordCount = (value: unknown, unit = ''): string | null => {
  const amount = recordNumber(value);
  return amount === null ? null : `${Math.round(amount).toLocaleString('en-US')}${unit}`;
};

const recordTitle = (value: unknown): string | null => {
  const text = textOf(value);
  return text === null ? null : titleCase(text);
};

const formatBaths = (full: unknown, half: unknown): string | null => {
  const fullCount = recordNumber(full);
  if (fullCount === null) return null;
  const halfCount = recordNumber(half);
  return halfCount === null ? `${fullCount} full` : `${fullCount} full, ${halfCount} half`;
};

/** The public records behind the research. A multi-unit building's totals are not one home's, so they are left out. */
export const recordFacts = (records: ResearchRecords): ZillowFact[] => {
  const flood = records.flood ?? {};
  const state = records.stateParcel ?? {};
  const city = records.cityParcel ?? {};
  const units = recordNumber(city.DwellingUnits);
  const single = units === null || units === 1;
  const zone = textOf(flood.FLD_ZONE);
  const zoneName = recordTitle(flood.ZONE_SUBTY);

  return toFacts([
    ['Municipality', recordTitle(state.PLACENAME)],
    ['School district', recordTitle(state.SCHOOLDIST)],
    ['Elementary school', textOf(city.ElementarySchool)],
    ['Middle school', textOf(city.MiddleSchool)],
    ['High school', textOf(city.HighSchool)],
    ['Flood zone', zone && (zoneName ? `${zone} (${zoneName})` : zone)],
    ['Year built (city)', textOf(recordNumber(city.YearBuilt))],
    ['Style (city)', textOf(city.HomeStyle)],
    ['Units in building', units !== null && units > 1 ? String(units) : null],
    ['Bedrooms (city)', single ? recordCount(city.Bedrooms) : null],
    ['Baths (city)', single ? formatBaths(city.FullBaths, city.HalfBaths) : null],
    ['Living area (city)', single ? recordCount(city.TotalLivingArea, ' sqft') : null],
    ['Finished basement (city)', single ? recordCount(city.FinishedBasement, ' sqft') : null],
    ['Lot size (city)', recordCount(city.LotSize, ' sqft')],
    [
      units !== null && units > 1 ? 'Assessed value (whole building)' : 'Assessed value',
      recordDollars(city.CurrentTotal) ?? recordDollars(state.CNTASSDVALUE)
    ]
  ]);
};

// Nothing is best when fewer than two homes have a value or all of them match
const bestOf = (values: (number | null)[], direction: 'low' | 'high' | undefined): number[] => {
  const known = values.filter((value): value is number => value !== null);
  if (!direction || known.length < 2 || new Set(known).size === 1) return [];
  const best = direction === 'low' ? Math.min(...known) : Math.max(...known);
  return values.flatMap((value, index) => (value === best ? [index] : []));
};

const measuredRow = (
  label: string,
  properties: ZillowProperty[],
  valueOf: (property: ZillowProperty) => number | null,
  format: (property: ZillowProperty) => string | null,
  direction: 'low' | 'high'
): CompareRow => ({
  label,
  values: properties.map(format),
  best: bestOf(properties.map(valueOf), direction)
});

const factRows = (facts: ZillowFact[][]): CompareRow[] => {
  const labels = [...new Set(facts.flatMap(list => list.map(fact => fact.label)))];
  return labels.map(label => ({
    label,
    values: facts.map(list => list.find(fact => fact.label === label)?.value ?? null),
    best: []
  }));
};

/** Listing rows for every home, then record and summary rows for the homes that have research. */
export const compareRows = (properties: ZillowProperty[], research: ZillowResearchMap = {}): CompareRow[] => {
  const numberRow = (label: string, key: 'beds' | 'baths' | 'sqft'): CompareRow =>
    measuredRow(
      label,
      properties,
      property => parseListingNumber(property[key]),
      property => formatCount(property[key]),
      'high'
    );

  const rows: CompareRow[] = [
    measuredRow(
      'Rent',
      properties,
      property => parseListingNumber(property.monthlyRent || property.price),
      property => formatRent(property.monthlyRent || property.price),
      'low'
    ),
    measuredRow('Rent per sqft', properties, rentPerSqft, formatRentPerSqft, 'low'),
    measuredRow(
      'Drive to work',
      properties,
      property => property.commute?.durationSeconds ?? null,
      property => (property.commute ? formatCommute(property.commute) : null),
      'low'
    ),
    measuredRow(
      'Drive to Whole Foods',
      properties,
      property => property.wholeFoods?.durationSeconds ?? null,
      property => (property.wholeFoods ? formatDrive(property.wholeFoods) : null),
      'low'
    ),
    numberRow('Beds', 'beds'),
    numberRow('Baths', 'baths'),
    numberRow('Sqft', 'sqft'),
    ...factRows(properties.map(property => listingFacts(property).filter(fact => fact.label !== 'Rent per sqft'))),
    ...factRows(
      properties.map(property =>
        toFacts([['Amenities', property.amenities?.length ? property.amenities.join(', ') : null]])
      )
    ),
    ...factRows(properties.map(({ id }) => (research[id] ? recordFacts(research[id].records) : []))),
    ...factRows(
      properties.map(({ id }) =>
        toFacts([['Research', research[id] && (research[id].brief?.verdict ?? research[id].report.summary)]])
      )
    ),
    ...factRows(
      properties.map(({ id }) => {
        const brief = research[id]?.brief;
        if (!brief) return [];
        return toFacts([
          ['Two dogs', brief.dogs.text],
          ...BRIEF_NICE_TO_HAVES.map(({ key, label }): [string, string] => [label, brief[key].text]),
          ['Size with basement', brief.space.totalSqft ? sqft(brief.space.totalSqft) : null]
        ]);
      })
    )
  ];
  return rows.filter(row => row.values.some(value => value !== null));
};

/** Our best-ranked homes that are still in, best first. */
export const ourTop = (properties: ZillowProperty[], count: number): ZillowProperty[] =>
  properties
    .filter(property => property.rank != null && !property.hidden)
    .sort((a, b) => a.rank! - b.rank! || a.address.localeCompare(b.address))
    .slice(0, count);

/** Homes for a compare link, in its order; unknown and repeated ids are dropped. */
export const pickCompared = (
  ids: string | string[] | undefined,
  properties: ZillowProperty[],
  max: number
): ZillowProperty[] => {
  const wanted = [...new Set((Array.isArray(ids) ? ids.join(',') : (ids ?? '')).split(','))];
  return wanted
    .flatMap(id => {
      const property = properties.find(candidate => candidate.id === id);
      return property ? [property] : [];
    })
    .slice(0, max);
};

const SOURCE_LABELS: Record<string, string> = {
  'listing': 'Listing',
  'public-records': 'Public records',
  'accessdane.danecounty.gov': 'Dane County property record',
  'www.cityofmadison.com': 'City of Madison'
};

export const sourceLabel = (source: string): string => {
  if (!source.startsWith('https://')) return SOURCE_LABELS[source] ?? source;
  try {
    const { hostname } = new URL(source);
    return SOURCE_LABELS[hostname] ?? hostname;
  } catch {
    return source;
  }
};

const RECENT_BUILD_YEAR = 2015;

const petTag = (pets: string | null | undefined): ZillowTag | null => {
  if (!hasListingValue(pets)) return null;
  const text = pets.toLowerCase();
  const cats = /\bcats?\b/.test(text);
  const dogs = /\bdogs?\b/.test(text.replace(/small dogs?/g, ''));
  const smallDogs = /small dogs?/.test(text);
  const label =
    cats && dogs
      ? 'Cats & dogs OK'
      : cats && smallDogs
        ? 'Cats & small dogs'
        : dogs
          ? 'Dogs OK'
          : smallDogs
            ? 'Small dogs only'
            : cats
              ? 'Cats only'
              : null;
  return label ? { label, icon: 'paw', color: 'amber' } : null;
};

const laundryTag = (laundry: string | null | undefined): ZillowTag | null => {
  if (!hasListingValue(laundry)) return null;
  const text = laundry.toLowerCase();
  if (text.includes('in unit')) return { label: 'In-unit laundry', icon: 'washer', color: 'sky' };
  if (text.includes('hookup')) return { label: 'Washer/dryer hookups', icon: 'washer', color: 'sky' };
  if (text.includes('none')) return { label: 'No laundry', icon: 'ban', color: 'danger' };
  return null;
};

const parkingTag = (parking: string | null | undefined): ZillowTag | null => {
  if (!hasListingValue(parking) || !/garage/i.test(parking)) return null;
  const spaces = parking.match(/(\d+)\s+(?:attached\s+)?garage spaces?/i)?.[1];
  const label = spaces ? `${spaces}-car garage` : /attached/i.test(parking) ? 'Attached garage' : 'Garage';
  return { label, icon: 'car', color: 'violet' };
};

const coolingTag = (cooling: string | null | undefined): ZillowTag | null => {
  if (!hasListingValue(cooling)) return null;
  if (/central/i.test(cooling)) return { label: 'Central air', icon: 'snowflake', color: 'sky' };
  if (/air condition/i.test(cooling)) return { label: 'A/C', icon: 'snowflake', color: 'sky' };
  return null;
};

const leaseTag = (lease: string | null | undefined): ZillowTag | null => {
  if (!hasListingValue(lease)) return null;
  if (/short[ -]term|6[ -]9 months?/i.test(lease)) return { label: 'Short lease OK', icon: 'lease', color: 'emerald' };
  if (/6[ -]month/i.test(lease)) return { label: '6-month lease', icon: 'lease', color: 'emerald' };
  if (/1[ -]year|12[ -]month/i.test(lease)) return { label: '1-year lease', icon: 'lease', color: 'emerald' };
  return null;
};

// Amenities worth a tag, matched case-insensitively; the first match of each wins
const AMENITY_TAGS: { pattern: RegExp; tag: ZillowTag }[] = [
  { pattern: /dishwasher/i, tag: { label: 'Dishwasher', icon: 'home', color: 'violet' } },
  { pattern: /\byard\b/i, tag: { label: 'Yard', icon: 'tree', color: 'emerald' } },
  { pattern: /basement/i, tag: { label: 'Basement', icon: 'home', color: 'violet' } },
  { pattern: /walk[ -]in closet/i, tag: { label: 'Walk-in closet', icon: 'home', color: 'violet' } },
  { pattern: /fire ?pit/i, tag: { label: 'Fire pit', icon: 'flame', color: 'rose' } },
  { pattern: /renovated/i, tag: { label: 'Renovated', icon: 'sparkle', color: 'emerald' } },
  { pattern: /furnished/i, tag: { label: 'Furnished', icon: 'home', color: 'violet' } },
  { pattern: /bus ?line/i, tag: { label: 'Near a bus line', icon: 'bus', color: 'sky' } }
];

/** Quick tags for a home's best-known features, drawn from its listing fields. */
const listingRent = (property: ZillowProperty): number | null =>
  parseListingNumber(property.monthlyRent || property.price);

// By the rounded minutes shown, so "20 min" is never flagged
const isLongCommute = (property: ZillowProperty): boolean =>
  !!property.commute && Math.round(property.commute.durationSeconds / 60) > ZILLOW_LONG_COMMUTE_MINUTES;

/** Flags for the listing-side must-haves: rent over the limit and a long commute. */
export const mustHaveTags = (property: ZillowProperty): ZillowTag[] => {
  const rent = listingRent(property);
  const tags: ZillowTag[] = [];
  if (rent !== null && rent > ZILLOW_RENT_LIMIT) {
    tags.push({ label: `Over $${ZILLOW_RENT_LIMIT.toLocaleString('en-US')}`, icon: 'ban', color: 'danger' });
  }
  if (isLongCommute(property)) tags.push({ label: 'Long commute', icon: 'car', color: 'amber' });
  return tags;
};

/** Rent, two dogs and the commute, each met, flagged or unknown; dogs come from the brief. */
export const mustHaves = (property: ZillowProperty, brief: ZillowBrief | null | undefined): MustHave[] => {
  const rent = listingRent(property);
  const limit = `$${ZILLOW_RENT_LIMIT.toLocaleString('en-US')}`;
  const dogs = brief?.dogs;
  return [
    {
      label: 'Rent',
      status: rent === null ? 'unknown' : rent > ZILLOW_RENT_LIMIT ? 'flag' : 'ok',
      detail:
        rent === null
          ? 'Not listed'
          : `${formatRent(String(rent))}/mo${rent > ZILLOW_RENT_LIMIT ? `, over ${limit}` : ''}`
    },
    {
      label: 'Two dogs',
      status: !dogs || dogs.tier === 'unclear' ? 'unknown' : dogs.tier === 'no' ? 'flag' : 'ok',
      detail: dogs?.text ?? 'No brief yet'
    },
    {
      label: 'Commute',
      status: !property.commute ? 'unknown' : isLongCommute(property) ? 'flag' : 'ok',
      detail: property.commute ? `${formatDriveTime(property.commute.durationSeconds)} to work` : 'Not worked out'
    }
  ];
};

// The brief's nice-to-haves, in the order they're shown
export const BRIEF_NICE_TO_HAVES: { key: BriefRowKey; label: string }[] = [
  { key: 'garage', label: 'Garage' },
  { key: 'yard', label: 'Yard' },
  { key: 'basement', label: 'Basement' },
  { key: 'lawnCare', label: 'Lawn care' },
  { key: 'utilities', label: 'Utilities' }
];

const sqft = (value: number) => `${value.toLocaleString('en-US')} sq ft`;

/** The size with the basement worked in: a headline and the parts behind it. */
export const describeSpace = (space: BriefSpace): { headline: string | null; parts: string[] } => {
  const finish =
    space.finishedBasementSqft && space.finishedBasementSqft !== space.basementSqft
      ? ` (${space.finishedBasementSqft.toLocaleString('en-US')} finished)`
      : space.finishedBasementSqft
        ? ' (finished)'
        : space.basementFinish
          ? ` (${space.basementFinish === 'partly' ? 'partly finished' : space.basementFinish})`
          : '';
  const basement = space.basementSqft && `${sqft(space.basementSqft)} basement${finish}`;
  const parts: string[] = [];
  let headline: string | null = null;
  if (space.totalSqft && space.aboveGroundSqft && basement) {
    headline = `${sqft(space.totalSqft)} with the basement`;
    parts.push(`${sqft(space.aboveGroundSqft)} above ground + ${basement}`);
    if (space.listedSqft) {
      parts.push(
        `Zillow lists ${sqft(space.listedSqft)}${space.listingIncludesBasement === null ? '' : space.listingIncludesBasement ? ', counting the basement' : ', not counting the basement'}`
      );
    }
  } else {
    if (space.listedSqft) headline = `${sqft(space.listedSqft)} listed`;
    if (basement) parts.push(`${basement[0].toUpperCase()}${basement.slice(1)}; unclear if Zillow counts it`);
  }
  if (space.recordsAboveGroundSqft && space.recordsAboveGroundSqft !== space.aboveGroundSqft) {
    parts.push(`Public records: ${sqft(space.recordsAboveGroundSqft)} above ground`);
  }
  return { headline, parts };
};

export const listingTags = (property: ZillowProperty, now = new Date()): ZillowTag[] => {
  const availability = formatAvailability(property.availableDate, now);
  const year = typeof property.yearBuilt === 'number' ? property.yearBuilt : Number(property.yearBuilt);
  const fireplace =
    /fireplace/i.test(property.heating ?? '') || (property.amenities ?? []).some(item => /fireplace/i.test(item));
  const amenities = AMENITY_TAGS.filter(({ pattern }) =>
    (property.amenities ?? []).some(item => pattern.test(item))
  ).map(({ tag }) => tag);

  return [
    ...mustHaveTags(property),
    availability && { label: availability, icon: 'calendar', color: 'emerald' },
    petTag(property.petsAllowed),
    laundryTag(property.laundry),
    parkingTag(property.parking),
    coolingTag(property.cooling),
    fireplace && { label: 'Fireplace', icon: 'flame', color: 'rose' },
    leaseTag(property.leaseTerm),
    Number.isInteger(year) &&
      year >= RECENT_BUILD_YEAR && { label: `Built ${year}`, icon: 'sparkle', color: 'emerald' },
    ...amenities
  ].filter((tag): tag is ZillowTag => Boolean(tag));
};

const DESCRIPTION_ORDER: ZillowDescriptionKind[] = ['costs', 'rules', 'inside', 'outside', 'location'];

/** The description's facts grouped by kind, costs and rules first; empty kinds are left out. */
export const groupDescription = (points: ZillowDescriptionPoint[] | undefined): ZillowDescriptionGroup[] =>
  DESCRIPTION_ORDER.map(kind => ({
    kind,
    points: (points ?? []).filter(point => point.kind === kind).map(point => point.text)
  })).filter(group => group.points.length > 0);

/** "Park Central · 3-bed plan"; detailed adds the unit and how many plans the building has */
export const buildingLabel = (building: ZillowBuilding | null | undefined, detailed = false): string | null => {
  const plan = building?.floorPlan;
  if (!plan) return null;
  const parts = [building.name, `${plan.beds}-bed plan${detailed && plan.unit ? ` (${plan.unit})` : ''}`].filter(
    Boolean
  );
  let label = parts.join(' · ');
  if (detailed && building.planCount && building.planCount > 1) label += ` of ${building.planCount} floor plans`;
  if (!plan.matchesTarget) label += ' (no 3-bed listed)';
  return label;
};
