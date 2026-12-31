import type { AmazonFilters, AmazonSort } from '@/types/amazon';

// Display order for the tech view. The names come from the `tech` rules in finances/amazon_rules.json.
export const TECH_TYPES = [
  'Graphics cards',
  'Processors',
  'Motherboards',
  'Memory',
  'Storage',
  'Power supplies',
  'Cooling',
  'PC cases',
  'PC accessories',
  'Monitors',
  'Computers & tablets',
  'Keyboards & mice',
  'Audio & recording',
  'Gaming & VR',
  'TV & streaming',
  'Networking',
  'Smart home',
  'Cameras & doorbells',
  'Phones, trackers & other',
  'Cables, chargers & hubs',
  'Cases, mounts & stands'
];

export const AMAZON_SORTS: { id: AmazonSort; label: string; needsPrices?: boolean }[] = [
  { id: 'newest', label: 'Newest first' },
  { id: 'oldest', label: 'Oldest first' },
  { id: 'name', label: 'Name, A to Z' },
  { id: 'priceHigh', label: 'Price, high to low', needsPrices: true },
  { id: 'priceLow', label: 'Price, low to high', needsPrices: true }
];

export const DEFAULT_AMAZON_FILTERS: AmazonFilters = { search: '', group: '', year: '', sort: 'newest' };

export const AMAZON_PAGE_SIZE = 100;
export const TECH_PREVIEW_SIZE = 6;
