'use client';

import { useState } from 'react';

import { removeItem, updateItem } from '@/api/oishii';
import { IconButton, MinusIcon, PlusIcon, ReceiptIcon, TrashIcon } from '@/components/oishii/OishiiUI';
import type { PantryDetail, PantryItem } from '@/types/oishii';
import { groupItemsByCategory } from '@/utils/oishii';

interface ItemGridProps {
  pantry: PantryDetail;
  onChanged: () => void | Promise<void>;
}

export const ItemGrid = ({ pantry, onChanged }: ItemGridProps) => {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const memberName = (userId: string) =>
    pantry.members.find(member => member.userId === userId)?.displayName ?? 'someone';

  const run = async (item: PantryItem, action: () => Promise<unknown>) => {
    setPendingId(item.id);
    setError('');
    try {
      await action();
      await onChanged();
    } catch (err) {
      console.error(err);
      setError(`Couldn’t update ${item.name}. Try again.`);
    } finally {
      setPendingId(null);
    }
  };

  const adjustQuantity = (item: PantryItem, delta: number) => {
    const next = Math.max(0, item.quantity + delta);
    if (next !== item.quantity) run(item, () => updateItem(pantry.id, item.id, { quantity: next }));
  };

  const handleRemove = (item: PantryItem) => {
    if (window.confirm(`Remove “${item.name}” from the pantry?`)) run(item, () => removeItem(pantry.id, item.id));
  };

  return (
    <div className="space-y-8">
      {error && <p className="text-sm text-danger">{error}</p>}
      {groupItemsByCategory(pantry.items).map(group => (
        <section key={group.category}>
          <h3 className="mb-3 flex items-baseline gap-2 font-oswald text-xl text-fg">
            {group.category}
            <span className="font-sans text-sm text-subtle">{group.items.length}</span>
          </h3>
          <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {group.items.map(item => {
              const isPending = pendingId === item.id;
              const isOut = item.quantity <= 0;
              const scanned = item.source === 'instacart-scan';
              return (
                <li
                  key={item.id}
                  title={`Added by ${memberName(item.addedByUserId)}${scanned ? ' from an Instacart receipt' : ''}`}
                  className={`flex items-center gap-2 rounded-lg border border-line bg-surface py-2 pr-1 pl-3 ${isPending ? 'opacity-60' : ''}`}
                >
                  <div className="min-w-0 flex-1">
                    <p className={`flex items-center gap-1.5 truncate font-medium ${isOut ? 'text-subtle line-through' : 'text-fg'}`}>
                      <span className="truncate">{item.name}</span>
                      {scanned && <ReceiptIcon className="h-3.5 w-3.5 shrink-0 text-link" />}
                    </p>
                    {isOut && <p className="text-xs text-warning">Out</p>}
                  </div>
                  <div className="flex items-center rounded-md bg-surface-raised">
                    <IconButton
                      label={`One less ${item.name}`}
                      onClick={() => adjustQuantity(item, -1)}
                      disabled={isPending || isOut}
                      className="h-7 w-7"
                    >
                      <MinusIcon className="h-3.5 w-3.5" />
                    </IconButton>
                    <span className="min-w-[2.5ch] text-center text-sm tabular-nums text-fg">
                      {item.quantity}
                      {item.unit && <span className="ml-1 text-xs text-muted">{item.unit}</span>}
                    </span>
                    <IconButton
                      label={`One more ${item.name}`}
                      onClick={() => adjustQuantity(item, 1)}
                      disabled={isPending}
                      className="h-7 w-7"
                    >
                      <PlusIcon className="h-3.5 w-3.5" />
                    </IconButton>
                  </div>
                  <IconButton label={`Remove ${item.name}`} onClick={() => handleRemove(item)} disabled={isPending}>
                    <TrashIcon />
                  </IconButton>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
};
