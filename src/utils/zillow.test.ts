import { describe, it, expect } from 'vitest';
import type { ResearchRecords, ZillowProperty, ZillowResearch } from '@/types/zillow';
import {
  compareRows,
  formatAvailability,
  formatCommute,
  formatCommuteRange,
  formatDriveTime,
  formatMiles,
  formatRent,
  getCommuteRange,
  getListingPhotos,
  hasListingValue,
  matchPicks,
  parseListingNumber,
  pickCompared,
  recordFacts,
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

  it('does not mutate the input', () => {
    const input = [far, near];
    sortListings(input, 'commute');
    expect(addresses(input)).toEqual(['far', 'near']);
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

  it('prefers the highlights verdict for the research row', () => {
    const research = {
      a: {
        report: { summary: 'Long summary' },
        highlights: { verdict: 'Short verdict', points: [], questions: [] },
        records: records(),
        sources: [],
        researchedAt: 1
      } as unknown as ZillowResearch
    };
    expect(row('Research', compareRows(homes, research))?.values).toEqual(['Short verdict', null]);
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
