import type { ZillowProsCons } from '@/types/zillow';

// Our finalists, keyed by full address. Each point is relative to the other finalist; sources are the listings, the
// MLS room tables, the drive-time lookups and our research (docs/specs/zillow-research.md).
export const ZILLOW_PROS_CONS: Record<string, ZillowProsCons> = {
  '2169 Spring Dreams Ln, Madison, WI 53718': {
    pros: [
      '$55 a month cheaper ($2,795)',
      '4 bedrooms: the lower-level one works as a guest room or office',
      'Newest of the two: built in 2024, with brand-new appliances',
      'Shorter commute: 15–16 min against 20–21',
      'Cats and dogs allowed, with no size limit listed',
      '3–5 min closer to Whole Foods, Trader Joe’s and Willy Street Co-op',
      '22×8 ft deck off the dining room',
      'Neighborhood playground and park'
    ],
    cons: [
      'Half of a duplex: we share a wall',
      'Three levels of stairs: garage below, living in the middle, bedrooms up top',
      'Smaller rooms: living room 15×16, primary bedroom 13×15, other bedrooms 10×11',
      'Small lot with no real yard; the deck is the outdoor space',
      'Much less storage: an 808 sq ft basement, part of it the fourth bedroom, against 1,800 sq ft',
      'Most listing photos of furnished rooms were AI-staged, so the rooms are untested in person'
    ]
  },
  '360 Bella Way, Sun Prairie, WI 53590': {
    pros: [
      'Everything on one floor: no stairs day to day',
      'A whole house: no shared walls, on a quarter-acre landscaped yard',
      '1,800 sq ft basement for storage, plus a 2.5-car garage',
      'Flex room for an office, a fireplace and 10 ft ceilings in the hall',
      'Walk to Metro Market (0.4 mi); Costco and Woodman’s are 1.5 mi away',
      'Bigger living space: 2,045 sq ft all on the main floor'
    ],
    cons: [
      'Dogs up to 25 lbs only, and no cats',
      '$55 a month more ($2,850)',
      'Longer commute: 20–21 min against 15–16',
      '3 bedrooms and 2.5 baths, one bedroom fewer',
      'Room sizes unknown: no floor plan or MLS room table found',
      'Older (2018) and lived in: a rental since 2022',
      'Basement is unfinished: storage only'
    ]
  }
};
