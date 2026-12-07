import type { TourSettings, ZillowCardOption, ZillowFavoriteColor } from '@/types/zillow';

// Turns on the rank column/badges and the ranked-vs-backups split on /zillow. Rankings saved in Firestore are kept
// while this is off.
export const ZILLOW_RANKING_ENABLED = true;

export const ZILLOW_COMPARE_MAX = 4;

// localStorage keys for what home cards show; each is on unless turned off
export const ZILLOW_CARD_OPTION_KEYS: Record<ZillowCardOption, string> = {
  tags: 'zillowCardTags',
  compare: 'zillowCardCompare',
  distance: 'zillowCardDistance'
};

export const ZILLOW_CARD_OPTIONS: { option: ZillowCardOption; label: string }[] = [
  { option: 'tags', label: 'Tags' },
  { option: 'compare', label: 'Compare' },
  { option: 'distance', label: 'Distance' }
];

// Must-haves (spec zillow-research ZR-20): favorites meet the basics, so only these are flagged
export const ZILLOW_RENT_LIMIT = 3200;
export const ZILLOW_LONG_COMMUTE_MINUTES = 20;

// Tour planner (docs/specs/zillow-tour.md ZT-4)
export const ZILLOW_TOUR_KEY = 'zillowTour';
// The tour covers our best-ranked homes, the first few on day one
export const ZILLOW_TOUR_TOP = 10;
export const ZILLOW_TOUR_FIRST_DAY = 5;
// sessionStorage: the /zillow view (grid, table or map) this tab last showed
export const ZILLOW_VIEW_KEY = 'zillowView';
// Where we're staying; every day starts and ends here
export const ZILLOW_TOUR_HOTEL = { name: 'Hotel Indigo', address: '901 E Washington Ave, Madison, WI 53703' };
export const ZILLOW_TOUR_DEFAULTS: TourSettings = {
  viewMinutes: 30,
  days: [
    { date: '2026-12-11', start: '09:00', end: '17:00' },
    { date: '2026-12-12', start: '09:00', end: '17:00' }
  ],
  skipped: []
};

// Matches brainerd-api's favorites limits
export const ZILLOW_FAVORITES_MAX = 12;
export const ZILLOW_FAVORITE_LABEL_MAX = 40;
export const ZILLOW_FAVORITE_COLORS: ZillowFavoriteColor[] = ['emerald', 'sky', 'violet', 'amber', 'rose'];
