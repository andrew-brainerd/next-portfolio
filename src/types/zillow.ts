/** A drive with no traffic */
export interface ZillowDrive {
  durationSeconds: number;
  distanceMeters: number;
}

export interface ZillowCommute {
  // With no traffic
  durationSeconds: number;
  distanceMeters: number;
  // Leaving at 8 AM on a weekday
  rushSeconds?: number | null;
}

export interface ZillowImage {
  url: string;
  thumbnail: string;
  hash: string;
}

export type ZillowSortKey = 'rank' | 'commute' | 'rentAsc' | 'rentDesc' | 'sqft' | 'beds';

export interface ZillowPick {
  id: string;
  reason: string;
}

export interface ZillowAnswer {
  summary: string;
  picks: ZillowPick[];
}

export interface ZillowMatch {
  property: ZillowProperty;
  reason: string;
}

export type ZillowDescriptionKind = 'inside' | 'outside' | 'location' | 'costs' | 'rules';

export interface ZillowDescriptionPoint {
  text: string;
  kind: ZillowDescriptionKind;
}

// Written by brainerd-api scripts/zillow-descriptions.js: the description's facts without the sales copy
export interface ZillowDescriptionSummary {
  points: ZillowDescriptionPoint[];
}

export interface ZillowDescriptionGroup {
  kind: ZillowDescriptionKind;
  points: string[];
}

export type ZillowTagIcon =
  'calendar' | 'paw' | 'washer' | 'car' | 'snowflake' | 'flame' | 'lease' | 'sparkle' | 'home' | 'tree' | 'bus' | 'ban';

// Parts of a home card that can be shown or hidden
export type ZillowCardOption = 'tags' | 'compare' | 'distance' | 'wholeFoods';

export type ZillowTagColor = 'emerald' | 'sky' | 'violet' | 'amber' | 'rose' | 'danger';

export interface ZillowTag {
  label: string;
  icon: ZillowTagIcon;
  color: ZillowTagColor;
}

export interface ZillowFloorPlan {
  beds: number;
  baths: number | null;
  sqft: number | null;
  price: number;
  unit: string | null;
  /** False when the building has no 3-bed plan and the largest one was used */
  matchesTarget: boolean;
}

/** Set when the favorite is an apartment building; the listing's rent, beds, baths and sqft are for floorPlan */
export interface ZillowBuilding {
  name: string | null;
  planCount?: number;
  unitCount?: number | null;
  floorPlan?: ZillowFloorPlan | null;
}

export interface ZillowProperty {
  id: string;
  address: string;
  price: string;
  monthlyRent: string;
  link: string;
  status: string;
  beds: number;
  baths: number;
  sqft: number;
  propertyType: string;
  yearBuilt: number;
  laundry: string;
  parking: string;
  heating: string;
  cooling: string;
  petsAllowed: string;
  amenities: string[];
  availableDate: string;
  leaseTerm: string;
  deposit: string;
  image: string;
  images?: ZillowImage[];
  commute?: ZillowCommute | null;
  // To Madison's Whole Foods
  wholeFoods?: ZillowDrive | null;
  updatedOn: string;
  filename: string;
  lotSize: string | null;
  description: string | null;
  descriptionSummary?: ZillowDescriptionSummary;
  building?: ZillowBuilding | null;
  rank: number | null;
  // On our hidden list: kept out of every view until unhidden
  hidden?: boolean;
  // Ids of photos we've hidden, such as AI-staged ones
  hiddenPhotos?: string[];
  // Our favorite things about the home; members only
  favorites?: ZillowFavorite[];
}

export interface GoogleSource {
  title: string;
  url: string;
}

export interface GoogleAnswer {
  text: string;
  sources: GoogleSource[];
  searchSuggestions: string[];
}

export interface GoogleAsk {
  property: ZillowProperty;
  answer?: GoogleAnswer;
  error?: string;
}

export interface ResearchFinding {
  text: string;
  // "listing", "public-records" or the URL it came from
  sourceUrl: string;
  confidence: 'high' | 'medium' | 'low';
}

export interface ResearchSection {
  topic: string;
  findings: ResearchFinding[];
}

export interface ResearchReport {
  summary: string;
  sections: ResearchSection[];
  questionsToAsk: string[];
  notFound: string[];
}

export type BriefTier = 'great' | 'good' | 'no' | 'unclear';

export interface BriefRow {
  tier: BriefTier;
  text: string;
  // "listing", "public-records" or the URLs behind it
  sources: string[];
}

export interface BriefPoint {
  text: string;
  sources: string[];
}

// Square feet are worked out by brainerd-api from the listed size, never by the model
export interface BriefSpace {
  listedSqft: number | null;
  basementSqft: number | null;
  finishedBasementSqft: number | null;
  recordsAboveGroundSqft: number | null;
  basementFinish: 'finished' | 'partly' | 'unfinished' | null;
  listingIncludesBasement: boolean | null;
  aboveGroundSqft: number | null;
  totalSqft: number | null;
  text: string | null;
  sources: string[];
}

export type BriefRowKey = 'dogs' | 'garage' | 'yard' | 'lawnCare' | 'utilities' | 'basement';

// Claude's brief from the listing and the research (spec zillow-research ZR-19)
export type ZillowBrief = Record<BriefRowKey, BriefRow> & {
  verdict: string;
  space: BriefSpace;
  pros: BriefPoint[];
  cons: BriefPoint[];
  questions: string[];
};

// A must-have check: met, flagged, or not known
export interface MustHave {
  label: string;
  status: 'ok' | 'flag' | 'unknown';
  detail: string;
}

export interface ResearchRecords {
  flood: Record<string, unknown> | null;
  stateParcel: Record<string, unknown> | null;
  cityParcel: Record<string, unknown> | null;
}

export interface ZillowResearch {
  report: ResearchReport;
  brief: ZillowBrief | null;
  records: ResearchRecords;
  sources: string[];
  researchedAt: number;
}

export type ZillowResearchMap = Record<string, ZillowResearch>;

export interface ZillowFact {
  label: string;
  value: string;
}

export interface CompareRow {
  label: string;
  // One per home, in order; null when unknown
  values: (string | null)[];
  // Positions of the best homes, empty when the row has no better or worse
  best: number[];
}

// Tour planner (docs/specs/zillow-tour.md)

/** Drive seconds between points: home ids, plus "start" when a starting address was given. */
export interface TourDrives {
  points: string[];
  seconds: (number | null)[][];
}

export interface TourDaySettings {
  date: string;
  start: string;
  end: string;
}

export interface TourSettings {
  viewMinutes: number;
  days: TourDaySettings[];
  skipped: string[];
}

/** What sets a home apart from the other finalist, for the Our top 2 page. */
export interface ZillowProsCons {
  pros: string[];
  cons: string[];
}

/** A viewing we've booked: a date (YYYY-MM-DD), a 24-hour time (HH:MM) and an optional note. */
export interface ZillowFavorite {
  label: string;
}

/** Favorites by address */
export type ZillowFavorites = Record<string, ZillowFavorite[]>;

export interface TourBooking {
  date: string;
  time: string;
  note: string;
}

export type TourBookings = Record<string, TourBooking>;

export interface TourStop {
  property: ZillowProperty;
  // When the viewing starts (after any wait for a booked time) and ends, in minutes after midnight
  arrive: number;
  leave: number;
  driveMinutes: number;
  booking: TourBooking | null;
  // Early for a booked time
  waitMinutes: number;
}

export interface TourDay {
  date: string;
  startMinutes: number;
  endMinutes: number;
  stops: TourStop[];
  returnDriveMinutes: number;
  driveMinutes: number;
  finishMinutes: number;
}

export interface TourPlan {
  days: TourDay[];
  // Booked for a day the trip doesn't include
  leftOver: ZillowProperty[];
  noAddress: ZillowProperty[];
}
