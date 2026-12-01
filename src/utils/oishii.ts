import type { PantryItem } from '@/types/oishii';

export const UNCATEGORIZED = 'Other';

export interface ItemGroup {
  category: string;
  items: PantryItem[];
}

// Items grouped by category, categories A–Z with "Other" last, items A–Z within each
export const groupItemsByCategory = (items: PantryItem[]): ItemGroup[] => {
  const groups = new Map<string, PantryItem[]>();
  for (const item of items) {
    const category = item.category?.trim() || UNCATEGORIZED;
    const key = [...groups.keys()].find(existing => existing.toLowerCase() === category.toLowerCase()) ?? category;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.entries()]
    .map(([category, groupItems]) => ({
      category,
      items: [...groupItems].sort((a, b) => a.name.localeCompare(b.name))
    }))
    .sort((a, b) => {
      if (a.category === UNCATEGORIZED) return 1;
      if (b.category === UNCATEGORIZED) return -1;
      return a.category.localeCompare(b.category);
    });
};

// Category names already used in a pantry, for the add-item suggestions
export const pantryCategories = (items: PantryItem[]): string[] =>
  groupItemsByCategory(items)
    .map(group => group.category)
    .filter(category => category !== UNCATEGORIZED);
