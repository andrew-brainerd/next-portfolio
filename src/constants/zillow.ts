import type { ZillowCardOption } from '@/types/zillow';

// Turns on the rank column/badges and the ranked-vs-backups split on /zillow. Rankings saved in Firestore are kept
// while this is off.
export const ZILLOW_RANKING_ENABLED = false;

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
