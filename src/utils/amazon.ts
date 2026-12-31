import { TECH_TYPES } from '@/constants/amazon';
import type { AmazonFilters, AmazonGroup, AmazonItem, AmazonSort, AmazonView } from '@/types/amazon';

export const groupNameOf = (item: AmazonItem, view: AmazonView): string =>
  view === 'tech' ? (item.tech ?? '') : item.category;

export const itemsInView = (items: AmazonItem[], view: AmazonView): AmazonItem[] =>
  view === 'tech' ? items.filter(item => item.tech) : items;

const fold = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

// Every word has to appear somewhere, in any order
const matchesSearch = (item: AmazonItem, words: string[]) => {
  const text = fold(`${item.name} ${item.category} ${item.tech ?? ''} ${item.store} ${item.asin}`);
  return words.every(word => text.includes(word));
};

// Undefined prices sort last either way
const byPrice = (a: AmazonItem, b: AmazonItem, direction: 1 | -1) => {
  if (a.price === undefined || b.price === undefined)
    return Number(a.price === undefined) - Number(b.price === undefined);
  return (a.price - b.price) * direction;
};

const COMPARE: Record<AmazonSort, (a: AmazonItem, b: AmazonItem) => number> = {
  newest: (a, b) => b.date.localeCompare(a.date),
  oldest: (a, b) => a.date.localeCompare(b.date),
  name: (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }),
  priceHigh: (a, b) => byPrice(a, b, -1),
  priceLow: (a, b) => byPrice(a, b, 1)
};

/** Search and year only, so group counts can be shown for the rest */
export const searchItems = (items: AmazonItem[], { search, year }: AmazonFilters): AmazonItem[] => {
  const words = fold(search).split(/\s+/).filter(Boolean);
  return items.filter(item => (!year || item.date.startsWith(year)) && matchesSearch(item, words));
};

export const sortItems = (items: AmazonItem[], sort: AmazonSort): AmazonItem[] => [...items].sort(COMPARE[sort]);

/** Groups in display order: part types in a fixed order, categories by size */
export const groupItems = (items: AmazonItem[], view: AmazonView): AmazonGroup[] => {
  const groups = new Map<string, AmazonItem[]>();
  for (const item of items) {
    const name = groupNameOf(item, view);
    groups.set(name, [...(groups.get(name) ?? []), item]);
  }
  const rank = (name: string) => {
    const index = TECH_TYPES.indexOf(name);
    return index === -1 ? TECH_TYPES.length : index;
  };
  return [...groups]
    .map(([name, grouped]) => ({ name, items: grouped }))
    .sort((a, b) =>
      view === 'tech' ? rank(a.name) - rank(b.name) : b.items.length - a.items.length || a.name.localeCompare(b.name)
    );
};

export const yearsOf = (items: AmazonItem[]): string[] =>
  [...new Set(items.map(item => item.date.slice(0, 4)))].sort().reverse();

/** Drops the prices again without another request */
export const concealPrices = (items: AmazonItem[]): AmazonItem[] => items.map(item => ({ ...item, price: undefined }));

/** Cancelled orders were never paid for */
export const totalSpent = (items: AmazonItem[]): number =>
  items.reduce((sum, item) => sum + (item.cancelled ? 0 : (item.price ?? 0)), 0);

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const formatPrice = (price: number): string => dollars.format(price);

const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
export const formatOrderDate = (date: string): string => day.format(new Date(`${date}T00:00:00Z`));

/** Whole Foods and Audible lines have no useful Amazon product page */
const hasProductPage = ({ asin, store }: AmazonItem) => store === 'Amazon' && /^[A-Z0-9]{10}$/.test(asin);

export const productUrl = (item: AmazonItem): string | null =>
  hasProductPage(item) ? `https://www.amazon.com/dp/${item.asin}` : null;

/** Amazon answers with a 1x1 image when it has no photo under that id, which is about half the time */
export const productImageUrl = (item: AmazonItem): string | null =>
  hasProductPage(item) ? `https://m.media-amazon.com/images/P/${item.asin}.01._SL160_.jpg` : null;
