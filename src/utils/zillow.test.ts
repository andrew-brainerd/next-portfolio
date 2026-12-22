import { describe, it, expect } from 'vitest';
import type { BriefSpace, ResearchRecords, ZillowBrief, ZillowProperty, ZillowResearch } from '@/types/zillow';
import {
  cardPhoto,
  describeSpace,
  mustHaves,
  mustHaveTags,
  buildingLabel,
  compareRows,
  formatAvailability,
  formatCommute,
  formatCommuteRange,
  formatCommuteTime,
  formatDrive,
  formatDriveTime,
  formatMiles,
  formatRent,
  getCommuteRange,
  getListingPhotos,
  groupDescription,
  hasListingValue,
  listingTags,
  matchPicks,
  parseListingNumber,
  ourTop,
  photoId,
  pickCompared,
  recordFacts,
  isHiddenHome,
  shortAddress,
  sortListings,
  sourceLabel
} from './zillow';

const listing = (overrides: Partial<ZillowProperty>): ZillowProperty =>
  ({
    address: '1 Main St',
    price: '$2,000/mo',
    monthlyRent: '$2,000/mo',
    beds: 2,
    sqft: 1000,
    image: '',
    ...overrides
  }) as ZillowProperty;

const space = (overrides: Partial<BriefSpace> = {}): BriefSpace => ({
  listedSqft: 2122,
  basementSqft: 1178,
  finishedBasementSqft: 700,
  recordsAboveGroundSqft: null,
  basementFinish: 'partly',
  listingIncludesBasement: true,
  aboveGroundSqft: 1422,
  totalSqft: 2600,
  text: null,
  sources: [],
  ...overrides
});

const brief = (overrides: Partial<ZillowBrief> = {}): ZillowBrief => {
  const row = (text: string) => ({ tier: 'good' as const, text, sources: ['listing'] });
  return {
    verdict: 'Short verdict',
    dogs: row('Two dogs OK'),
    garage: { ...row('2-car attached'), tier: 'great' },
    yard: row('Yard'),
    lawnCare: row('Landlord mows'),
    utilities: row('Water included'),
    basement: row('Partly finished'),
    space: space(),
    pros: [],
    cons: [],
    questions: [],
    ...overrides
  };
};

describe('parseListingNumber', () => {
  it('parses display strings', () => {
    expect(parseListingNumber('$2,595/mo')).toBe(2595);
    expect(parseListingNumber('1,530')).toBe(1530);
    expect(parseListingNumber('2.5')).toBe(2.5);
  });

  it('passes numbers through', () => {
    expect(parseListingNumber(3)).toBe(3);
  });

  it('returns null for missing or non-numeric values', () => {
    expect(parseListingNumber(undefined)).toBeNull();
    expect(parseListingNumber('')).toBeNull();
    expect(parseListingNumber('N/A')).toBeNull();
  });
});

describe('formatRent', () => {
  it('drops the /mo suffix and keeps thousands separators', () => {
    expect(formatRent('$2,595/mo')).toBe('$2,595');
  });

  it('returns the original text when there is no number', () => {
    expect(formatRent('Contact')).toBe('Contact');
  });
});

describe('formatDriveTime', () => {
  it('rounds to whole minutes with a 1 minute floor', () => {
    expect(formatDriveTime(1379)).toBe('23 min');
    expect(formatDriveTime(10)).toBe('1 min');
  });

  it('switches to hours past 60 minutes', () => {
    expect(formatDriveTime(3600)).toBe('1 hr');
    expect(formatDriveTime(4500)).toBe('1 hr 15 min');
  });
});

describe('formatMiles / formatCommute', () => {
  it('converts meters to one-decimal miles', () => {
    expect(formatMiles(18912)).toBe('11.8 mi');
  });

  it('joins time and distance', () => {
    expect(formatCommute({ durationSeconds: 1379, distanceMeters: 18912 })).toBe('23 min · 11.8 mi');
    expect(formatCommute({ durationSeconds: 1379, distanceMeters: 18912, rushSeconds: 1860 })).toBe('23–31 min · 11.8 mi');
  });

  it('shows one time when rush hour rounds the same or is missing', () => {
    expect(formatCommuteTime({ durationSeconds: 900, distanceMeters: 1, rushSeconds: 910 })).toBe('15 min');
    expect(formatCommuteTime({ durationSeconds: 900, distanceMeters: 1, rushSeconds: null })).toBe('15 min');
    expect(formatCommuteTime({ durationSeconds: 900, distanceMeters: 1, rushSeconds: 1440 })).toBe('15–24 min');
  });
});

describe('getCommuteRange / formatCommuteRange', () => {
  it('finds the shortest and longest commute, ignoring listings without one', () => {
    const range = getCommuteRange([
      listing({ commute: { durationSeconds: 660, distanceMeters: 1 } }),
      listing({ commute: null }),
      listing({ commute: { durationSeconds: 1380, distanceMeters: 1 } })
    ]);
    expect(range).toEqual({ min: 660, max: 1380 });
    expect(formatCommuteRange(range!)).toBe('11–23 min');
  });

  it('runs from the shortest drive with no traffic to the longest at rush hour', () => {
    const range = getCommuteRange([
      listing({ commute: { durationSeconds: 660, distanceMeters: 1, rushSeconds: 720 } }),
      listing({ commute: { durationSeconds: 1380, distanceMeters: 1, rushSeconds: 1920 } })
    ]);
    expect(range).toEqual({ min: 660, max: 1920 });
  });

  it('returns null when nothing has a commute', () => {
    expect(getCommuteRange([listing({})])).toBeNull();
  });

  it('shows a single value when every commute rounds the same', () => {
    expect(formatCommuteRange({ min: 600, max: 610 })).toBe('10 min');
  });
});

describe('getListingPhotos', () => {
  it('puts the cover first and skips its gallery duplicate', () => {
    const photos = getListingPhotos(
      listing({
        image: 'https://photos.zillowstatic.com/fp/aaa111-p_f.jpg',
        images: [
          { url: 'https://photos.zillowstatic.com/fp/aaa111-big.jpg', thumbnail: '', hash: 'aaa111' },
          { url: 'https://photos.zillowstatic.com/fp/bbb222-big.jpg', thumbnail: '', hash: 'bbb222' }
        ]
      })
    );
    expect(photos).toEqual([
      'https://photos.zillowstatic.com/fp/aaa111-p_f.jpg',
      'https://photos.zillowstatic.com/fp/bbb222-big.jpg'
    ]);
  });

  it('caps the number of photos', () => {
    const images = Array.from({ length: 30 }, (_, i) => ({ url: `u${i}`, thumbnail: '', hash: `h${i}` }));
    expect(getListingPhotos(listing({ images }))).toHaveLength(12);
  });
});

describe('formatAvailability', () => {
  const now = new Date(2026, 10, 28, 15, 0);

  it('keeps "Available Now" and drops missing values', () => {
    expect(formatAvailability('Available Now', now)).toBe('Available Now');
    expect(formatAvailability(null, now)).toBeNull();
    expect(formatAvailability('N/A', now)).toBeNull();
  });

  it('shows future dates without the year when it is this year', () => {
    expect(formatAvailability('Tue Dec 15 2026', now)).toBe('Available Dec 15');
  });

  it('adds the year for dates in another year', () => {
    expect(formatAvailability('Fri Jan 1 2027', now)).toBe('Available Jan 1, 2027');
  });

  it('treats today and past dates as available now', () => {
    expect(formatAvailability('Sat Nov 28 2026', now)).toBe('Available Now');
    expect(formatAvailability('Mon Nov 2 2026', now)).toBe('Available Now');
  });

  it('passes unparseable text through', () => {
    expect(formatAvailability('Ask the landlord', now)).toBe('Ask the landlord');
  });
});

describe('hasListingValue', () => {
  it('treats empty and N/A as missing', () => {
    expect(hasListingValue('In Unit')).toBe(true);
    expect(hasListingValue('N/A')).toBe(false);
    expect(hasListingValue(' ')).toBe(false);
    expect(hasListingValue(null)).toBe(false);
  });
});

describe('sortListings', () => {
  const near = listing({
    address: 'near',
    monthlyRent: '$2,500/mo',
    sqft: 900,
    commute: { durationSeconds: 600, distanceMeters: 1 }
  });
  const far = listing({
    address: 'far',
    monthlyRent: '$1,900/mo',
    sqft: 1500,
    commute: { durationSeconds: 1500, distanceMeters: 1 }
  });
  const unknown = listing({ address: 'unknown', monthlyRent: '', price: '', sqft: undefined, commute: null });
  const addresses = (list: ZillowProperty[]) => list.map(p => p.address);

  it('sorts by shortest commute', () => {
    expect(addresses(sortListings([far, unknown, near], 'commute'))).toEqual(['near', 'far', 'unknown']);
  });

  it('sorts rent both ways with missing rent last', () => {
    expect(addresses(sortListings([near, unknown, far], 'rentAsc'))).toEqual(['far', 'near', 'unknown']);
    expect(addresses(sortListings([far, unknown, near], 'rentDesc'))).toEqual(['near', 'far', 'unknown']);
  });

  it('sorts by most space', () => {
    expect(addresses(sortListings([near, unknown, far], 'sqft'))).toEqual(['far', 'near', 'unknown']);
  });

  it('sorts by our ranking with unranked homes last', () => {
    const first = listing({ address: 'first', rank: 1 });
    const second = listing({ address: 'second', rank: 2 });
    const unranked = listing({ address: 'unranked', rank: null });
    expect(addresses(sortListings([unranked, second, first], 'rank'))).toEqual(['first', 'second', 'unranked']);
  });

  it('does not mutate the input', () => {
    const input = [far, near];
    sortListings(input, 'commute');
    expect(addresses(input)).toEqual(['far', 'near']);
  });
});

describe('isHiddenHome', () => {
  it('uses a change made on the page before the saved list', () => {
    const hidden = listing({ address: 'a', hidden: true });
    const shown = listing({ address: 'b' });
    expect([isHiddenHome(hidden, {}), isHiddenHome(shown, {})]).toEqual([true, false]);
    expect([isHiddenHome(hidden, { a: false }), isHiddenHome(shown, { b: true })]).toEqual([false, true]);
  });
});

describe('matchPicks', () => {
  it('keeps the order of the picks and skips homes that are not on the page', () => {
    const properties = [listing({ id: 'a' }), listing({ id: 'b' })];
    const picks = [
      { id: 'b', reason: 'Closest' },
      { id: 'gone', reason: 'Removed' },
      { id: 'a', reason: 'Biggest' }
    ];
    expect(matchPicks(picks, properties).map(match => [match.property.id, match.reason])).toEqual([
      ['b', 'Closest'],
      ['a', 'Biggest']
    ]);
  });
});

const records = (overrides: Partial<ResearchRecords> = {}): ResearchRecords => ({
  flood: { FLD_ZONE: 'X', ZONE_SUBTY: 'AREA OF MINIMAL FLOOD HAZARD' },
  stateParcel: { PLACENAME: 'CITY OF MONONA', CNTASSDVALUE: 203300 },
  cityParcel: null,
  ...overrides
});

const valueOf = (facts: { label: string; value: string }[], label: string) =>
  facts.find(fact => fact.label === label)?.value;

describe('recordFacts', () => {
  it('shows one home’s city figures', () => {
    const facts = recordFacts(
      records({
        cityParcel: {
          DwellingUnits: 1,
          YearBuilt: 1955,
          FullBaths: 1,
          HalfBaths: 0,
          TotalLivingArea: 894,
          CurrentTotal: 217500
        }
      })
    );
    expect(valueOf(facts, 'Baths (city)')).toBe('1 full');
    expect(valueOf(facts, 'Living area (city)')).toBe('894 sqft');
    expect(valueOf(facts, 'Assessed value')).toBe('$217,500');
    expect(valueOf(facts, 'Flood zone')).toBe('X (Area Of Minimal Flood Hazard)');
  });

  it('leaves a multi-unit building’s totals out', () => {
    const facts = recordFacts(
      records({
        cityParcel: { DwellingUnits: 4, Bedrooms: 12, FullBaths: 8, TotalLivingArea: 6160, CurrentTotal: 1354200 }
      })
    );
    expect(valueOf(facts, 'Units in building')).toBe('4');
    expect(valueOf(facts, 'Bedrooms (city)')).toBeUndefined();
    expect(valueOf(facts, 'Assessed value (whole building)')).toBe('$1,354,200');
  });

  it('falls back to the statewide parcel and tolerates no records at all', () => {
    expect(valueOf(recordFacts(records()), 'Assessed value')).toBe('$203,300');
    expect(recordFacts({ flood: null, stateParcel: null, cityParcel: null })).toEqual([]);
  });
});

describe('compareRows', () => {
  const homes = [
    listing({ id: 'a', monthlyRent: '$2,000/mo', beds: 3 }),
    listing({ id: 'b', monthlyRent: '$2,500/mo', beds: 3, sqft: 2000 })
  ];
  const row = (label: string, rows = compareRows(homes)) => rows.find(candidate => candidate.label === label);

  it('marks the best value and leaves ties unmarked', () => {
    expect(row('Rent')).toEqual({ label: 'Rent', values: ['$2,000', '$2,500'], best: [0] });
    expect(row('Sqft')?.best).toEqual([1]);
    expect(row('Beds')?.best).toEqual([]);
  });

  it('drops rows no home has a value for', () => {
    expect(row('Drive to work')).toBeUndefined();
  });

  it('adds research rows with a gap for homes without any', () => {
    const research = {
      b: { report: { summary: 'Roomy' }, records: records(), sources: [], researchedAt: 1 } as unknown as ZillowResearch
    };
    const rows = compareRows(homes, research);
    expect(row('Research', rows)?.values).toEqual([null, 'Roomy']);
    expect(row('Municipality', rows)?.values).toEqual([null, 'City Of Monona']);
  });

  it('uses the brief for the research row and adds its rows', () => {
    const research = {
      a: {
        report: { summary: 'Long summary' },
        brief: brief(),
        records: records(),
        sources: [],
        researchedAt: 1
      } as unknown as ZillowResearch
    };
    const rows = compareRows(homes, research);
    expect(row('Research', rows)?.values).toEqual(['Short verdict', null]);
    expect(row('Two dogs', rows)?.values).toEqual(['Two dogs OK', null]);
    expect(row('Garage', rows)?.values).toEqual(['2-car attached', null]);
    expect(row('Size with basement', rows)?.values).toEqual(['2,600 sq ft', null]);
  });
});

describe('pickCompared', () => {
  const homes = ['a', 'b', 'c'].map(id => listing({ id }));

  it('keeps the link’s order, drops unknown and repeated ids and caps the count', () => {
    expect(pickCompared('c,x,a,c', homes, 4).map(home => home.id)).toEqual(['c', 'a']);
    expect(pickCompared('a,b,c', homes, 2)).toHaveLength(2);
    expect(pickCompared(undefined, homes, 4)).toEqual([]);
  });
});

describe('sourceLabel', () => {
  it('names known sources and falls back to the host', () => {
    expect(sourceLabel('public-records')).toBe('Public records');
    expect(sourceLabel('https://accessdane.danecounty.gov/1')).toBe('Dane County property record');
    expect(sourceLabel('https://example.com/a')).toBe('example.com');
  });
});

describe('listingTags', () => {
  const now = new Date(2026, 11, 2);
  const labels = (overrides: Partial<ZillowProperty>) => listingTags(listing(overrides), now).map(tag => tag.label);

  it('tags the common features in a fixed order', () => {
    expect(
      labels({
        availableDate: 'Available Now',
        petsAllowed: 'Cats, Dogs, Small Dogs',
        laundry: 'In Unit',
        parking: '2 Garage spaces',
        cooling: 'Air Conditioner, Central Air',
        heating: 'Fireplace, Natural Gas',
        leaseTerm: '1 Year',
        yearBuilt: 2023,
        amenities: ['Dishwasher', 'Large Yard', 'Close To Busline']
      })
    ).toEqual([
      'Available Now',
      'Cats & dogs OK',
      'In-unit laundry',
      '2-car garage',
      'Central air',
      'Fireplace',
      '1-year lease',
      'Built 2023',
      'Dishwasher',
      'Yard',
      'Near a bus line'
    ]);
  });

  it('reads the pet mix', () => {
    expect(labels({ petsAllowed: 'Small Dogs' })).toContain('Small dogs only');
    expect(labels({ petsAllowed: 'Cats, Small Dogs' })).toContain('Cats & small dogs');
    expect(labels({ petsAllowed: 'Dogs, Small Dogs' })).toContain('Dogs OK');
  });

  it('marks a home with no laundry and skips unknowns', () => {
    const tags = listingTags(
      listing({ laundry: 'Hookups, None', parking: 'Contact manager', leaseTerm: 'Contact For Details' }),
      now
    );
    expect(tags.map(tag => tag.label)).toEqual(['Washer/dryer hookups']);
    expect(labels({ laundry: 'None' })).toEqual(['No laundry']);
    expect(listingTags(listing({ laundry: 'None' }), now)[0].color).toBe('danger');
  });

  it('leaves out older build years and short or unknown leases', () => {
    expect(labels({ yearBuilt: 1982 })).toEqual([]);
    expect(labels({ leaseTerm: '1 year, or 6-9 months available' })).toEqual(['Short lease OK']);
    expect(labels({ parking: 'Attached Garage' })).toEqual(['Attached garage']);
  });
});

describe('groupDescription', () => {
  it('groups facts with costs and rules first and drops empty kinds', () => {
    expect(
      groupDescription([
        { text: 'Large yard', kind: 'outside' },
        { text: 'Tenant pays gas', kind: 'costs' },
        { text: 'Two family rooms', kind: 'inside' },
        { text: 'Landlord pays water', kind: 'costs' }
      ])
    ).toEqual([
      { kind: 'costs', points: ['Tenant pays gas', 'Landlord pays water'] },
      { kind: 'inside', points: ['Two family rooms'] },
      { kind: 'outside', points: ['Large yard'] }
    ]);
    expect(groupDescription(undefined)).toEqual([]);
  });
});

describe('buildingLabel', () => {
  const plan = { beds: 3, baths: 2.5, sqft: 1533, price: 2395, unit: 'Unit B-118', matchesTarget: true };

  it('names the building and the floor plan', () => {
    expect(buildingLabel({ name: 'Park Central', planCount: 7, floorPlan: plan })).toBe('Park Central · 3-bed plan');
    expect(buildingLabel({ name: 'Park Central', planCount: 7, floorPlan: plan }, true)).toBe(
      'Park Central · 3-bed plan (Unit B-118) of 7 floor plans'
    );
  });

  it('says when there was no 3-bed plan', () => {
    const building = {
      name: 'Alena Townhomes',
      planCount: 1,
      floorPlan: { ...plan, beds: 2, unit: null, matchesTarget: false }
    };
    expect(buildingLabel(building, true)).toBe('Alena Townhomes · 2-bed plan (no 3-bed listed)');
  });

  it('is empty for houses', () => {
    expect(buildingLabel(undefined)).toBeNull();
    expect(buildingLabel({ name: 'X', floorPlan: null })).toBeNull();
  });
});

describe('mustHaveTags', () => {
  it('flags rent over the limit and a commute over 20 minutes', () => {
    const labels = (overrides: Partial<ZillowProperty>) => mustHaveTags(listing(overrides)).map(tag => tag.label);
    expect(labels({ monthlyRent: '$3,250/mo', commute: { durationSeconds: 21 * 60, distanceMeters: 1 } })).toEqual([
      'Over $3,200',
      'Long commute'
    ]);
    expect(labels({ monthlyRent: '$3,200/mo', commute: { durationSeconds: 20 * 60 + 25, distanceMeters: 1 } })).toEqual([]);
  });
});

describe('mustHaves', () => {
  it('marks each must-have met, flagged or unknown', () => {
    const statuses = (property: ZillowProperty, withBrief: ZillowBrief | null) =>
      mustHaves(property, withBrief).map(check => `${check.label}:${check.status}`);
    expect(statuses(listing({ commute: { durationSeconds: 600, distanceMeters: 1 } }), brief())).toEqual([
      'Rent:ok',
      'Two dogs:ok',
      'Commute:ok'
    ]);
    expect(
      statuses(
        listing({ monthlyRent: '$3,400/mo', commute: { durationSeconds: 1500, distanceMeters: 1 } }),
        brief({ dogs: { tier: 'no', text: 'One pet max', sources: ['listing'] } })
      )
    ).toEqual(['Rent:flag', 'Two dogs:flag', 'Commute:flag']);
    expect(statuses(listing({ monthlyRent: '', price: '' }), null)).toEqual([
      'Rent:unknown',
      'Two dogs:unknown',
      'Commute:unknown'
    ]);
  });
});

describe('describeSpace', () => {
  it('leaves out whether Zillow counts the basement when that is unknown', () => {
    expect(describeSpace(space({ listingIncludesBasement: null })).parts[1]).toBe('Zillow lists 2,122 sq ft');
  });

  it('says finished once when the whole basement is finished', () => {
    expect(describeSpace(space({ basementSqft: 456, finishedBasementSqft: 456 })).parts[0]).toContain(
      '456 sq ft basement (finished)'
    );
  });

  it('works the basement into the size', () => {
    expect(describeSpace(space())).toEqual({
      headline: '2,600 sq ft with the basement',
      parts: [
        '1,422 sq ft above ground + 1,178 sq ft basement (700 finished)',
        'Zillow lists 2,122 sq ft, counting the basement'
      ]
    });
  });

  it('falls back to the listed size when it is unclear whether Zillow counts the basement', () => {
    expect(
      describeSpace(
        space({
          listedSqft: 1437,
          basementSqft: 456,
          finishedBasementSqft: null,
          basementFinish: 'finished',
          listingIncludesBasement: null,
          aboveGroundSqft: null,
          totalSqft: null,
          recordsAboveGroundSqft: 894
        })
      )
    ).toEqual({
      headline: '1,437 sq ft listed',
      parts: ['456 sq ft basement (finished); unclear if Zillow counts it', 'Public records: 894 sq ft above ground']
    });
  });
});

describe('shortAddress', () => {
  it('drops Madison, the state and the ZIP', () => {
    expect(shortAddress('1115 E Wilson St, Madison, WI 53703')).toBe('1115 E Wilson St');
    expect(shortAddress('6038 Driscoll Dr #6038, Madison, WI 53718')).toBe('6038 Driscoll Dr #6038');
  });

  it('keeps any other city', () => {
    expect(shortAddress('122 North St, Sun Prairie, WI 53590')).toBe('122 North St, Sun Prairie');
  });

  it('leaves an address without a state alone', () => {
    expect(shortAddress('Madison Ave Lofts')).toBe('Madison Ave Lofts');
  });
});

describe('formatDrive', () => {
  it('shows minutes and miles', () => {
    expect(formatDrive({ durationSeconds: 480, distanceMeters: 3701 })).toBe('8 min · 2.3 mi');
  });
});

describe('ourTop', () => {
  it('takes the best-ranked homes that are still in', () => {
    const homes = [
      { id: 'c', address: 'c', rank: 3 },
      { id: 'gone', address: 'gone', rank: 1, hidden: true },
      { id: 'a', address: 'a', rank: 1 },
      { id: 'none', address: 'none', rank: null },
      { id: 'b', address: 'b', rank: 2 }
    ] as ZillowProperty[];
    expect(ourTop(homes, 2).map(h => h.id)).toEqual(['a', 'b']);
  });
});

describe('hidden photos', () => {
  const url = (id: string) => `https://photos.zillowstatic.com/fp/${id}-cc_ft_768.jpg`;
  const a = 'a'.repeat(32);
  const b = 'b'.repeat(32);
  const c = 'c'.repeat(32);
  const property = {
    image: url(a),
    images: [a, b, c].map(id => ({ url: url(id), thumbnail: url(id), hash: id })),
    hiddenPhotos: [b]
  } as ZillowProperty;

  it('reads the id from a photo URL', () => {
    expect(photoId(url(a))).toBe(a);
    expect(photoId('https://example.com/a.jpg')).toBeNull();
  });

  it('leaves hidden photos out unless asked for', () => {
    expect(getListingPhotos(property, Infinity)).toEqual([url(a), url(c)]);
    expect(getListingPhotos(property, Infinity, true)).toEqual([url(a), url(b), url(c)]);
  });
});

describe('cardPhoto', () => {
  it('asks for a card-sized copy and leaves other addresses alone', () => {
    const base = 'https://photos.zillowstatic.com/fp/abc';
    expect(cardPhoto(`${base}-uncropped_scaled_within_1536_1152.jpg`)).toBe(`${base}-cc_ft_768.jpg`);
    expect(cardPhoto(`${base}-p_f.jpg`)).toBe(`${base}-p_f.jpg`);
  });
});
