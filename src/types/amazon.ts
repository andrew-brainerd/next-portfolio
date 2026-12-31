export interface AmazonItem {
  id: string;
  date: string;
  name: string;
  category: string;
  tech: string | null;
  quantity: number;
  /** Only sent when prices are revealed */
  price?: number;
  asin: string;
  store: string;
  cancelled: boolean;
  sensitive: boolean;
}

export interface AmazonHistory {
  updatedAt: number;
  items: AmazonItem[];
}

export interface AmazonReveal {
  prices: boolean;
  sensitive: boolean;
}

export type AmazonView = 'all' | 'tech';

export type AmazonSort = 'newest' | 'oldest' | 'name' | 'priceHigh' | 'priceLow';

export interface AmazonFilters {
  search: string;
  /** A category in the full view, a part type in the tech view */
  group: string;
  year: string;
  sort: AmazonSort;
}

export interface AmazonGroup {
  name: string;
  items: AmazonItem[];
}
