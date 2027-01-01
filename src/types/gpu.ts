export type GpuCondition = 'used' | 'refurbished' | 'any';
export type GpuBuying = 'fixed' | 'auction' | 'any';
export type GpuSort = 'value' | 'price' | 'speed' | 'ending';
export type GpuFitFilter = 'all' | 'possible' | 'sure';

export interface GpuListing {
  id: string;
  title: string;
  url: string;
  image: string | null;
  price: number;
  shipping: number | null;
  condition: string;
  isAuction: boolean;
  acceptsOffers: boolean;
  bids: number;
  endsAt: string | null;
  seller: { name: string; feedbackPercent: number | null; feedbackCount: number };
  location: string;
}

export interface GpuSearch {
  queries: string[];
  minPrice: number;
  maxPrice: number;
  condition: GpuCondition;
  buying: GpuBuying;
  returnsOnly: boolean;
  zip: string;
}

export interface GpuSearchResult {
  listings: GpuListing[];
  failedQueries: string[];
}

export interface GpuCaseSpecs {
  name: string;
  maxLengthMm: number | null;
  slots: number | null;
  lowProfileOnly: boolean;
  powerSupplyWatts: number | null;
  hasGpuPowerCable: boolean | null;
  summary: string;
  sourceUrl: string | null;
  confidence: 'high' | 'medium' | 'low';
}

export interface GpuCase {
  id: string;
  url: string;
  status: 'working' | 'done' | 'failed';
  specs: GpuCaseSpecs | null;
  message: string | null;
}

export interface GpuPageData {
  ebayReady: boolean;
  cases: GpuCase[];
}

export interface GpuModel {
  id: string;
  name: string;
  vram: number;
  // 1080p gaming speed against an RTX 3060, which is 100
  speed: number;
  // The power supply the maker recommends for a typical computer
  supplyWatts: number;
  needsCable: boolean;
  // Shortest and longest versions sold, in millimetres
  length: [number, number];
  slots: number;
  hasLowProfile: boolean;
  note?: string;
}

export interface GpuComputer {
  maxLengthMm: number | null;
  slots: number | null;
  lowProfileOnly: boolean;
  supplyWatts: number | null;
  // null when it isn't known
  hasCable: boolean | null;
}

export type GpuFitStatus = 'fits' | 'check' | 'no';

export interface GpuFit {
  status: GpuFitStatus;
  reasons: string[];
}

export interface GpuMatch {
  listing: GpuListing;
  model: GpuModel | null;
  total: number;
  // Speed per dollar, null when the card isn't one we know
  value: number | null;
  fit: GpuFit | null;
}

export interface GpuFilters {
  modelIds: string[];
  text: string;
  minPrice: number;
  maxPrice: number;
  minVram: number;
  condition: GpuCondition;
  buying: GpuBuying;
  returnsOnly: boolean;
  fit: GpuFitFilter;
  sort: GpuSort;
  zip: string;
}

export interface GpuSavedState {
  filters: GpuFilters;
  computer: GpuComputer;
  caseId: string | null;
}
