'use client';

import { useState } from 'react';

interface ChipProps {
  selected?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}

export const Chip = ({ selected = false, onClick, children }: ChipProps) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={selected}
    className={`cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
      selected ? 'border-link bg-accent-soft text-link' : 'border-line bg-surface text-muted hover:text-fg'
    }`}
  >
    {children}
  </button>
);

interface CategoryEditorProps {
  label: string;
  categories: string[];
  onChange: (categories: string[]) => void;
}

// Editable list of category chips: × removes, the input adds on Enter
export const CategoryEditor = ({ label, categories, onChange }: CategoryEditorProps) => {
  const [draft, setDraft] = useState('');

  const add = () => {
    const value = draft.trim();
    if (value && !categories.some(category => category.toLowerCase() === value.toLowerCase())) {
      onChange([...categories, value]);
    }
    setDraft('');
  };

  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-fg">{label}</p>
      <div className="flex flex-wrap gap-2">
        {categories.map(category => (
          <span
            key={category}
            className="flex items-center gap-1 rounded-full border border-line bg-surface-raised py-1 pl-3 pr-1 text-sm text-fg"
          >
            {category}
            <button
              type="button"
              onClick={() => onChange(categories.filter(item => item !== category))}
              aria-label={`Remove ${category}`}
              className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-surface hover:text-fg"
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          onBlur={add}
          placeholder="Add a category"
          aria-label="Add a category"
          maxLength={40}
          className="min-w-32 flex-1 rounded-full border border-dashed border-line bg-transparent px-3 py-1 text-sm text-fg placeholder:text-subtle focus:border-link focus:outline-none"
        />
      </div>
    </div>
  );
};
