'use client';

import { useState } from 'react';

import { Button } from '@/components/Button';
import { MOVE_COLORS } from '@/constants/move';
import { ItemRow } from '@/components/us/move/ItemRow';
import { CategoryDot, DotsIcon, PlusIcon, categoryTint } from '@/components/us/move/MoveUI';
import type { MoveCategory, MoveCategoryInput, MoveItem, MoveMember } from '@/types/move';
import { categoryStatsOf, formatMoney, sortChecklist } from '@/utils/move';

interface ChecklistViewProps {
  categories: MoveCategory[];
  items: MoveItem[];
  members: MoveMember[];
  today: string;
  pendingIds: Set<string>;
  onToggle: (item: MoveItem) => void;
  onOpen: (item: MoveItem) => void;
  onQuickAdd: (categoryId: string, title: string) => Promise<boolean>;
  onAddCategory: (name: string) => Promise<boolean>;
  onUpdateCategory: (id: string, input: MoveCategoryInput) => void;
  onDeleteCategory: (category: MoveCategory) => void;
}

interface CategoryCardProps extends Omit<ChecklistViewProps, 'categories' | 'onAddCategory'> {
  category: MoveCategory;
}

const CategoryMenu = ({
  category,
  onRename,
  onUpdate,
  onDelete
}: {
  category: MoveCategory;
  onRename: () => void;
  onUpdate: (input: MoveCategoryInput) => void;
  onDelete: () => void;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`${category.name} options`}
        aria-expanded={open}
        onClick={() => setOpen(value => !value)}
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-surface-raised hover:text-fg"
      >
        <DotsIcon />
      </button>
      {open && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div className="absolute top-9 right-0 z-20 w-52 rounded-xl border border-line bg-surface-raised p-2 shadow-lg">
            <div className="grid grid-cols-4 gap-2 p-1" role="group" aria-label="Colour">
              {Object.entries(MOVE_COLORS).map(([key, hex]) => (
                <button
                  key={key}
                  type="button"
                  aria-label={key}
                  aria-pressed={category.color === key}
                  onClick={() => {
                    onUpdate({ color: key });
                    setOpen(false);
                  }}
                  style={{ backgroundColor: hex }}
                  className={`h-8 w-full cursor-pointer rounded-md ${category.color === key ? 'ring-2 ring-fg ring-offset-2 ring-offset-surface-raised' : ''}`}
                />
              ))}
            </div>
            <div className="mt-2 border-t border-line pt-2">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onRename();
                }}
                className="w-full cursor-pointer rounded-md px-2 py-1.5 text-left text-sm text-fg hover:bg-surface"
              >
                Rename
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onDelete();
                }}
                className="w-full cursor-pointer rounded-md px-2 py-1.5 text-left text-sm text-danger hover:bg-surface"
              >
                Delete category
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const CategoryCard = ({
  category,
  items,
  members,
  today,
  pendingIds,
  onToggle,
  onOpen,
  onQuickAdd,
  onUpdateCategory,
  onDeleteCategory
}: CategoryCardProps) => {
  const [title, setTitle] = useState('');
  const [adding, setAdding] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(category.name);

  const mine = sortChecklist(items.filter(item => item.categoryId === category.id));
  const stats = categoryStatsOf(items, category.id);
  const percent = stats.total ? (stats.done / stats.total) * 100 : 0;
  const ownerOf = (item: MoveItem) => members.find(member => member.userId === item.ownerUserId);

  const submitRename = () => {
    setRenaming(false);
    const trimmed = name.trim();
    if (trimmed && trimmed !== category.name) onUpdateCategory(category.id, { name: trimmed });
    else setName(category.name);
  };

  const submitQuickAdd = async () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setAdding(true);
    if (await onQuickAdd(category.id, trimmed)) setTitle('');
    setAdding(false);
  };

  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <header className="relative px-4 pt-4 pb-3">
        <div aria-hidden className="absolute inset-x-0 top-0 h-1" style={categoryTint(category.color, 100)} />
        <div className="flex items-center gap-2">
          <CategoryDot color={category.color} className="h-3 w-3" />
          {renaming ? (
            <input
              value={name}
              autoFocus
              maxLength={40}
              aria-label="Category name"
              onChange={event => setName(event.target.value)}
              onBlur={submitRename}
              onKeyDown={event => {
                if (event.key === 'Enter') submitRename();
                if (event.key === 'Escape') {
                  setName(category.name);
                  setRenaming(false);
                }
              }}
              className="min-w-0 flex-1 rounded-md border border-focus bg-surface-raised px-2 py-0.5 font-oswald text-xl text-fg focus:outline-none"
            />
          ) : (
            <h2 className="min-w-0 flex-1 truncate font-oswald text-xl text-fg">{category.name}</h2>
          )}
          <span className="text-sm text-subtle tabular-nums">
            {stats.done}/{stats.total}
          </span>
          <CategoryMenu
            category={category}
            onRename={() => setRenaming(true)}
            onUpdate={input => onUpdateCategory(category.id, input)}
            onDelete={() => onDeleteCategory(category)}
          />
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-raised">
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{ width: `${percent}%`, ...categoryTint(category.color, 100) }}
          />
        </div>
        {stats.estimated + stats.actual > 0 && (
          <p className="mt-2 text-xs text-subtle">
            {[
              stats.estimated > 0 && `${formatMoney(stats.estimated)} estimated`,
              stats.actual > 0 && `${formatMoney(stats.actual)} spent`
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}
      </header>

      <ul className="m-0 flex-1 list-none px-1 pb-1">
        {mine.map(item => (
          <ItemRow
            key={item.id}
            item={item}
            today={today}
            owner={ownerOf(item)}
            pending={pendingIds.has(item.id)}
            onToggle={() => onToggle(item)}
            onOpen={() => onOpen(item)}
          />
        ))}
        {mine.length === 0 && <li className="px-3 py-2 text-sm text-subtle">Nothing here yet.</li>}
      </ul>

      <form
        className="flex items-center gap-2 border-t border-line px-4 py-2"
        onSubmit={event => {
          event.preventDefault();
          submitQuickAdd();
        }}
      >
        <PlusIcon className="h-4 w-4 shrink-0 text-subtle" />
        <input
          value={title}
          onChange={event => setTitle(event.target.value)}
          placeholder="Add an item"
          aria-label={`Add an item to ${category.name}`}
          maxLength={120}
          disabled={adding}
          className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-fg placeholder:text-subtle focus:outline-none"
        />
      </form>
    </section>
  );
};

export const ChecklistView = ({ categories, onAddCategory, ...rest }: ChecklistViewProps) => {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setSaving(true);
    if (await onAddCategory(trimmed)) setName('');
    setSaving(false);
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:card-grid-96">
      {categories.map(category => (
        <CategoryCard key={category.id} category={category} {...rest} />
      ))}
      <form
        className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-line p-6"
        onSubmit={event => {
          event.preventDefault();
          submit();
        }}
      >
        <p className="font-oswald text-lg text-muted">New category</p>
        <div className="flex w-full max-w-xs gap-2">
          <input
            value={name}
            onChange={event => setName(event.target.value)}
            placeholder="e.g. Kids & school"
            aria-label="New category name"
            maxLength={40}
            disabled={saving}
            className="min-w-0 flex-1 rounded-lg border border-line bg-surface-raised px-3 py-2 text-sm text-fg placeholder:text-subtle focus:border-focus focus:outline-none"
          />
          <Button type="submit" disabled={saving || !name.trim()}>
            Add
          </Button>
        </div>
      </form>
    </div>
  );
};
