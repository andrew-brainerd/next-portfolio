import { describe, expect, it } from 'vitest';

import { DEFAULT_AMAZON_FILTERS } from '@/constants/amazon';
import type { AmazonItem } from '@/types/amazon';
import {
  concealPrices,
  formatOrderDate,
  groupItems,
  itemsInView,
  productImageUrl,
  productUrl,
  searchItems,
  sortItems,
  totalSpent,
  yearsOf
} from '@/utils/amazon';

const item = (id: string, overrides: Partial<AmazonItem> = {}): AmazonItem => ({
  id,
  date: '2024-05-01',
  name: `Item ${id}`,
  category: 'Home & Kitchen',
  tech: null,
  quantity: 1,
  asin: 'B000000000',
  store: 'Amazon',
  cancelled: false,
  ...overrides
});

const gpu = item('gpu', {
  name: 'ASUS GeForce RTX 5090',
  category: 'PC Components',
  tech: 'Graphics cards',
  price: 2000
});
const ram = item('ram', {
  name: 'Corsair DDR5 RAM',
  category: 'PC Components',
  tech: 'Memory',
  price: 200,
  date: '2023-01-31'
});
const mug = item('mug', { name: 'Pokémon mug', price: 12, date: '2025-12-31' });
const ids = (items: AmazonItem[]) => items.map(({ id }) => id);

describe('searchItems', () => {
  const search = (text: string, year = '') =>
    ids(searchItems([gpu, ram, mug], { ...DEFAULT_AMAZON_FILTERS, search: text, year }));

  it('needs every word, in any order and case', () => {
    expect(search('5090 asus')).toEqual(['gpu']);
    expect(search('asus mug')).toEqual([]);
    expect(search('  ')).toEqual(['gpu', 'ram', 'mug']);
  });

  it('ignores accents and matches the part type', () => {
    expect(search('pokemon')).toEqual(['mug']);
    expect(search('graphics')).toEqual(['gpu']);
  });

  it('filters by year', () => {
    expect(search('', '2023')).toEqual(['ram']);
  });
});

describe('sortItems', () => {
  it('sorts by date, name and price without changing the input', () => {
    const items = [gpu, ram, mug];
    expect(ids(sortItems(items, 'newest'))).toEqual(['mug', 'gpu', 'ram']);
    expect(ids(sortItems(items, 'oldest'))).toEqual(['ram', 'gpu', 'mug']);
    expect(ids(sortItems(items, 'name'))).toEqual(['gpu', 'ram', 'mug']);
    expect(ids(sortItems(items, 'priceLow'))).toEqual(['mug', 'ram', 'gpu']);
    expect(ids(items)).toEqual(['gpu', 'ram', 'mug']);
  });

  it('puts unknown prices last both ways', () => {
    const items = [item('none'), gpu, mug];
    expect(ids(sortItems(items, 'priceHigh'))).toEqual(['gpu', 'mug', 'none']);
    expect(ids(sortItems(items, 'priceLow'))).toEqual(['mug', 'gpu', 'none']);
  });
});

describe('views and groups', () => {
  it('keeps only tech in the tech view, in part order', () => {
    const tech = itemsInView([mug, ram, gpu], 'tech');
    expect(groupItems(tech, 'tech').map(({ name }) => name)).toEqual(['Graphics cards', 'Memory']);
  });

  it('orders categories by size', () => {
    expect(groupItems([mug, ram, gpu], 'all').map(({ name }) => name)).toEqual(['PC Components', 'Home & Kitchen']);
  });

  it('lists years newest first', () => {
    expect(yearsOf([gpu, ram, mug, item('x')])).toEqual(['2025', '2024', '2023']);
  });
});

describe('concealPrices', () => {
  it('drops every price', () => {
    const hidden = concealPrices([gpu, mug]);
    expect(ids(hidden)).toEqual(['gpu', 'mug']);
    expect(hidden.every(({ price }) => price === undefined)).toBe(true);
  });
});

describe('formatting', () => {
  it('leaves cancelled orders out of the total', () => {
    expect(totalSpent([gpu, mug, item('c', { price: 99, cancelled: true })])).toBe(2012);
  });

  it('formats the order date without a timezone shift', () => {
    expect(formatOrderDate('2024-05-01')).toBe('May 1, 2024');
  });

  it('links only Amazon products', () => {
    expect(productUrl(gpu)).toBe('https://www.amazon.com/dp/B000000000');
    expect(productUrl(item('wf', { store: 'Whole Foods' }))).toBeNull();
    expect(productImageUrl(gpu)).toContain('/B000000000.');
    expect(productImageUrl(item('wf', { store: 'Whole Foods' }))).toBeNull();
  });
});
