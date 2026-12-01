'use client';

import { useState } from 'react';

import { Button } from '@/components/Button';
import { AuthMessage } from '@/components/auth/AuthButtons';
import { UserAvatar } from '@/components/UserAvatar';
import { MOVE_PRIORITY_LABELS } from '@/constants/move';
import { CategoryDot, FIELD_CLASS, LABEL_CLASS, RoundCheckbox } from '@/components/us/move/MoveUI';
import type { MoveCategory, MoveItem, MoveItemInput, MoveMember, MovePriority } from '@/types/move';
import { parseMoney } from '@/utils/move';

interface ItemPanelProps {
  item?: MoveItem;
  defaults?: { categoryId?: string; dueDate?: string };
  categories: MoveCategory[];
  members: MoveMember[];
  onSave: (input: MoveItemInput) => Promise<string | null>;
  onDelete?: () => Promise<string | null>;
}

const PRIORITIES: MovePriority[] = ['high', 'normal', 'low'];

const moneyText = (value?: number) => (value == null ? '' : String(value));

export const ItemPanel = ({ item, defaults, categories, members, onSave, onDelete }: ItemPanelProps) => {
  const [title, setTitle] = useState(item?.title ?? '');
  const [categoryId, setCategoryId] = useState(item?.categoryId ?? defaults?.categoryId ?? categories[0]?.id ?? '');
  const [dueDate, setDueDate] = useState(item?.dueDate ?? defaults?.dueDate ?? '');
  const [priority, setPriority] = useState<MovePriority>(item?.priority ?? 'normal');
  const [ownerUserId, setOwnerUserId] = useState(item?.ownerUserId ?? '');
  const [estimate, setEstimate] = useState(moneyText(item?.estimate));
  const [actual, setActual] = useState(moneyText(item?.actual));
  const [link, setLink] = useState(item?.link ?? '');
  const [notes, setNotes] = useState(item?.notes ?? '');
  const [done, setDone] = useState(item?.done ?? false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ isError: false, message: '' });

  const badMoney = (estimate.trim() && parseMoney(estimate) === null) || (actual.trim() && parseMoney(actual) === null);
  const category = categories.find(c => c.id === categoryId);

  const submit = async () => {
    if (!title.trim() || !categoryId) return;
    if (badMoney) {
      setMessage({ isError: true, message: 'Costs need to be dollar amounts, like 1200.' });
      return;
    }
    setSaving(true);
    setMessage({ isError: false, message: '' });
    const error = await onSave({
      title: title.trim(),
      categoryId,
      dueDate: dueDate || null,
      priority,
      ownerUserId: ownerUserId || null,
      estimate: parseMoney(estimate),
      actual: parseMoney(actual),
      link: link.trim() || null,
      notes: notes.trim() || null,
      done
    });
    setSaving(false);
    if (error) setMessage({ isError: true, message: error });
  };

  const remove = async () => {
    if (!onDelete || !window.confirm(`Delete “${item?.title}”?`)) return;
    setSaving(true);
    const error = await onDelete();
    setSaving(false);
    if (error) setMessage({ isError: true, message: error });
  };

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={event => {
        event.preventDefault();
        submit();
      }}
    >
      <div className="flex items-start gap-3">
        <span className="pt-2.5">
          <RoundCheckbox checked={done} label={done ? 'Mark not done' : 'Mark done'} onChange={() => setDone(!done)} />
        </span>
        <div className="flex-1">
          <label htmlFor="move-title" className="sr-only">
            Title
          </label>
          <input
            id="move-title"
            value={title}
            onChange={event => setTitle(event.target.value)}
            placeholder="What needs doing?"
            maxLength={120}
            autoFocus={!item}
            required
            className={`${FIELD_CLASS} font-oswald text-xl ${done ? 'text-subtle line-through' : ''}`}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="move-category" className={LABEL_CLASS}>
            Category
          </label>
          <div className="relative">
            {category && (
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2">
                <CategoryDot color={category.color} />
              </span>
            )}
            <select
              id="move-category"
              value={categoryId}
              onChange={event => setCategoryId(event.target.value)}
              className={`${FIELD_CLASS} pl-8`}
            >
              {categories.map(option => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="move-due" className={LABEL_CLASS}>
            Due
          </label>
          <input
            id="move-due"
            type="date"
            value={dueDate}
            onChange={event => setDueDate(event.target.value)}
            className={FIELD_CLASS}
          />
        </div>
      </div>

      <fieldset>
        <legend className={LABEL_CLASS}>Priority</legend>
        <div className="flex gap-2">
          {PRIORITIES.map(option => (
            <button
              key={option}
              type="button"
              aria-pressed={priority === option}
              onClick={() => setPriority(option)}
              className={`flex-1 cursor-pointer rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                priority === option
                  ? option === 'high'
                    ? 'border-danger bg-danger/10 text-danger'
                    : 'border-accent bg-accent-soft text-fg'
                  : 'border-line text-muted hover:bg-surface-raised'
              }`}
            >
              {MOVE_PRIORITY_LABELS[option]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={LABEL_CLASS}>Who’s on it</legend>
        <div className="flex flex-wrap gap-2">
          {members.map(member => (
            <button
              key={member.userId}
              type="button"
              aria-pressed={ownerUserId === member.userId}
              onClick={() => setOwnerUserId(ownerUserId === member.userId ? '' : member.userId)}
              className={`flex cursor-pointer items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm transition-colors ${
                ownerUserId === member.userId
                  ? 'border-accent bg-accent-soft text-fg'
                  : 'border-line text-muted hover:bg-surface-raised'
              }`}
            >
              <UserAvatar photoURL={member.photoURL} displayName={member.displayName} size={24} />
              {member.displayName.split(' ')[0]}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={!ownerUserId}
            onClick={() => setOwnerUserId('')}
            className={`cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors ${
              !ownerUserId ? 'border-accent bg-accent-soft text-fg' : 'border-line text-muted hover:bg-surface-raised'
            }`}
          >
            Either of us
          </button>
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="move-estimate" className={LABEL_CLASS}>
            Estimate
          </label>
          <input
            id="move-estimate"
            inputMode="decimal"
            value={estimate}
            onChange={event => setEstimate(event.target.value)}
            placeholder="$0"
            className={FIELD_CLASS}
          />
        </div>
        <div>
          <label htmlFor="move-actual" className={LABEL_CLASS}>
            Actual
          </label>
          <input
            id="move-actual"
            inputMode="decimal"
            value={actual}
            onChange={event => setActual(event.target.value)}
            placeholder="$0"
            className={FIELD_CLASS}
          />
        </div>
      </div>

      <div>
        <label htmlFor="move-link" className={LABEL_CLASS}>
          Link
        </label>
        <div className="flex gap-2">
          <input
            id="move-link"
            type="url"
            value={link}
            onChange={event => setLink(event.target.value)}
            placeholder="https://"
            className={FIELD_CLASS}
          />
          {item?.link && (
            <a
              href={item.link}
              target="_blank"
              rel="noreferrer"
              className="flex shrink-0 items-center rounded-lg border border-line px-3 text-sm text-link hover:bg-surface-raised"
            >
              Open
            </a>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="move-notes" className={LABEL_CLASS}>
          Notes
        </label>
        <textarea
          id="move-notes"
          value={notes}
          onChange={event => setNotes(event.target.value)}
          rows={5}
          maxLength={4000}
          placeholder="Quotes, confirmation numbers, who to call…"
          className={`${FIELD_CLASS} resize-y`}
        />
      </div>

      <AuthMessage {...message} />

      <div className="flex items-center gap-2">
        <Button type="submit" disabled={saving || !title.trim() || !categoryId}>
          {saving ? 'Saving…' : item ? 'Save' : 'Add item'}
        </Button>
        {onDelete && (
          <Button variant="ghost" className="ml-auto text-danger" onClick={remove} disabled={saving}>
            Delete
          </Button>
        )}
      </div>
    </form>
  );
};
