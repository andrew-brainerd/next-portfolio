'use client';

import { useId, useRef, useState } from 'react';

import { addItem } from '@/api/oishii';
import { AuthField } from '@/components/auth/AuthField';
import { AuthMessage } from '@/components/auth/AuthButtons';
import { Button } from '@/components/oishii/OishiiUI';
import type { AddItemInput } from '@/types/oishii';

interface AddItemFormProps {
  pantryId: string;
  categories: string[];
  onAdded: () => void | Promise<void>;
}

// Stays open after each add so several items can go in one after another
export const AddItemForm = ({ pantryId, categories, onAdded }: AddItemFormProps) => {
  const listId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('');
  const [category, setCategory] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ isError: false, message: '' });

  const handleSubmit = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) return;

    const input: AddItemInput = { name: trimmedName };
    const parsedQuantity = Number(quantity);
    if (quantity.trim() && Number.isFinite(parsedQuantity)) input.quantity = parsedQuantity;
    if (unit.trim()) input.unit = unit.trim();
    if (category.trim()) input.category = category.trim();

    setSubmitting(true);
    setMessage({ isError: false, message: '' });
    try {
      await addItem(pantryId, input);
      setName('');
      setQuantity('');
      setUnit('');
      setMessage({ isError: false, message: `Added ${trimmedName}.` });
      await onAdded();
      formRef.current?.querySelector('input')?.focus();
    } catch (err) {
      console.error(err);
      setMessage({ isError: true, message: 'Could not add the item. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      ref={formRef}
      className="flex flex-col gap-4"
      onSubmit={e => {
        e.preventDefault();
        handleSubmit();
      }}
    >
      <AuthField
        label="Item"
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="e.g. Soy sauce"
        autoCapitalize="sentences"
        disabled={submitting}
        autoFocus
        required
      />
      <div className="grid grid-cols-2 gap-3">
        <AuthField
          label="Quantity"
          type="number"
          inputMode="decimal"
          min={0}
          value={quantity}
          onChange={e => setQuantity(e.target.value)}
          placeholder="1"
          disabled={submitting}
        />
        <AuthField
          label="Unit"
          value={unit}
          onChange={e => setUnit(e.target.value)}
          placeholder="e.g. bottles"
          disabled={submitting}
        />
      </div>
      <AuthField
        label="Category"
        value={category}
        onChange={e => setCategory(e.target.value)}
        placeholder="e.g. Condiments"
        autoCapitalize="words"
        list={listId}
        disabled={submitting}
      />
      <datalist id={listId}>
        {categories.map(option => (
          <option key={option} value={option} />
        ))}
      </datalist>
      <div>
        <Button type="submit" disabled={submitting || !name.trim()}>
          {submitting ? 'Adding…' : 'Add item'}
        </Button>
      </div>
      <AuthMessage {...message} />
    </form>
  );
};
