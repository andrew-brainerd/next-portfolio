import { describe, it, expect } from 'vitest';
import type { PantryItem } from '@/types/oishii';
import { groupItemsByCategory, pantryCategories } from './oishii';

const item = (name: string, category?: string) => ({ id: name, name, category }) as PantryItem;

describe('groupItemsByCategory', () => {
  it('groups by category A–Z with Other last and sorts items', () => {
    const groups = groupItemsByCategory([
      item('Rice', 'Pantry'),
      item('Mystery'),
      item('Soy sauce', 'Condiments'),
      item('Flour', 'Pantry'),
      item('Blank', '  ')
    ]);
    expect(groups.map(g => g.category)).toEqual(['Condiments', 'Pantry', 'Other']);
    expect(groups[1].items.map(i => i.name)).toEqual(['Flour', 'Rice']);
    expect(groups[2].items.map(i => i.name)).toEqual(['Blank', 'Mystery']);
  });

  it('merges categories that differ only by case, keeping the first spelling', () => {
    const groups = groupItemsByCategory([item('Milk', 'Dairy'), item('Butter', 'dairy')]);
    expect(groups).toHaveLength(1);
    expect(groups[0].category).toBe('Dairy');
  });

  it('returns nothing for an empty pantry', () => {
    expect(groupItemsByCategory([])).toEqual([]);
  });
});

describe('pantryCategories', () => {
  it('lists named categories without Other', () => {
    expect(pantryCategories([item('a', 'Produce'), item('b'), item('c', 'Dairy')])).toEqual(['Dairy', 'Produce']);
  });
});
