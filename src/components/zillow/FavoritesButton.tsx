'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';

import { saveZillowFavorites } from '@/api/zillow';
import { Button } from '@/components/Button';
import { Modal } from '@/components/peapod/Modal';
import { FAVORITE_TAG_COLOR, HeartIcon } from '@/components/zillow/FavoriteTags';
import { ZILLOW_FAVORITE_LABEL_MAX, ZILLOW_FAVORITES_MAX } from '@/constants/zillow';
import type { ZillowFavorite, ZillowProperty } from '@/types/zillow';
import { isPlainKey, isTypingTarget } from '@/utils/keyboard';
import { shortAddress } from '@/utils/zillow';

interface FavoritesButtonProps {
  property: ZillowProperty;
  // D opens the modal; only one button on a page should take it
  shortcut?: boolean;
}

export const FavoritesButton = ({ property, shortcut = false }: FavoritesButtonProps) => {
  const router = useRouter();
  const saved = property.favorites ?? [];
  const [open, setOpen] = useState(false);
  const [tags, setTags] = useState<ZillowFavorite[]>(saved);
  const [label, setLabel] = useState('');
  const inputId = useId();
  // The tag being changed, by its place in the list; null while adding a new one
  const [editing, setEditing] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setLabel('');
    setEditing(null);
    setError(null);
  };

  const start = () => {
    setTags(saved);
    resetForm();
    setOpen(true);
  };
  const close = () => !pending && setOpen(false);

  useEffect(() => {
    if (!shortcut || open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isPlainKey(event, 'd') || isTypingTarget(event.target)) return;
      event.preventDefault();
      setTags(property.favorites ?? []);
      setLabel('');
      setEditing(null);
      setError(null);
      setOpen(true);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [shortcut, open, property.favorites]);

  // Escape closes only this modal, not the full-screen photos it may sit on top of
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      if (!pending) setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, pending]);

  const isTaken = (text: string, except: number | null) =>
    tags.some((tag, index) => index !== except && tag.label.toLowerCase() === text.toLowerCase());

  const edit = (index: number) => {
    if (editing === index) return resetForm();
    setEditing(index);
    setLabel(tags[index].label);
    setError(null);
  };

  const commitForm = () => {
    const text = label.trim();
    if (!text) return;
    if (isTaken(text, editing)) return setError('That one’s already on the list.');
    if (editing !== null) {
      setTags(tags.map((tag, index) => (index === editing ? { label: text } : tag)));
      return resetForm();
    }
    if (tags.length >= ZILLOW_FAVORITES_MAX) return setError(`Keep it to ${ZILLOW_FAVORITES_MAX} favorites.`);
    setTags([...tags, { label: text }]);
    resetForm();
  };

  const remove = (index: number) => {
    setTags(tags.filter((_, i) => i !== index));
    if (editing !== null) resetForm();
  };

  const save = async () => {
    // A typed-but-not-added favorite still counts
    const text = label.trim();
    let next = tags;
    if (text && !isTaken(text, editing)) {
      if (editing !== null) next = tags.map((tag, index) => (index === editing ? { label: text } : tag));
      else if (tags.length < ZILLOW_FAVORITES_MAX) next = [...tags, { label: text }];
    }
    setPending(true);
    setError(null);
    const result = await saveZillowFavorites(property.address, next).catch(() => null);
    setPending(false);
    if (!result?.ok) return setError(result?.message ?? 'Couldn’t save. Try again.');
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        onClick={start}
        aria-label={`Favorite things about ${property.address}`}
        aria-keyshortcuts={shortcut ? 'D' : undefined}
        title={shortcut ? 'Favorites (D)' : undefined}
      >
        <HeartIcon className="h-3.5 w-3.5 text-tag-favorite" />
        {saved.length > 0 ? `Favorites (${saved.length})` : 'Favorites'}
      </Button>
      {typeof document !== 'undefined' &&
        createPortal(
          <Modal isOpen={open} onClose={close}>
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Favorite things about ${property.address}`}
              className="flex max-h-[85dvh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
                <div className="min-w-0">
                  <h2 className="font-oswald text-2xl text-fg">Our favorite things</h2>
                  <p className="text-sm text-muted">{shortAddress(property.address)}</p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="-mr-2 cursor-pointer rounded-lg p-2 text-muted hover:bg-surface-raised hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                    <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>

              <div className="flex flex-col gap-6 overflow-y-auto px-6 py-5">
                {tags.length > 0 ? (
                  <ul className="flex flex-wrap gap-2">
                    {tags.map((tag, index) => (
                      <li
                        key={tag.label}
                        className={`inline-flex items-center rounded-full text-sm font-semibold ${FAVORITE_TAG_COLOR} ${
                          editing === index ? 'ring-2 ring-focus ring-offset-2 ring-offset-surface' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => edit(index)}
                          aria-pressed={editing === index}
                          aria-label={`Change ${tag.label}`}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full py-1 pr-1 pl-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                        >
                          <HeartIcon />
                          {tag.label}
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          aria-label={`Remove ${tag.label}`}
                          className="cursor-pointer rounded-full py-1 pr-2.5 pl-1 text-base leading-none opacity-70 hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-subtle">Nothing yet. Add what you love about this place.</p>
                )}

                <form
                  onSubmit={event => {
                    event.preventDefault();
                    commitForm();
                  }}
                  className="flex flex-col gap-1.5"
                >
                  <label htmlFor={inputId} className="text-sm font-medium text-fg">
                    {editing !== null ? 'Change favorite' : 'New favorite'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      id={inputId}
                      value={label}
                      onChange={event => setLabel(event.target.value)}
                      maxLength={ZILLOW_FAVORITE_LABEL_MAX}
                      placeholder="Big kitchen, fenced yard…"
                      autoFocus
                      className="min-w-0 flex-1 rounded-lg border border-line bg-surface-raised px-3 py-2 text-base text-fg placeholder:text-subtle focus:border-focus focus:outline-none"
                    />
                    <Button type="submit" variant="secondary" size="sm" disabled={!label.trim()}>
                      {editing !== null ? 'Update' : 'Add'}
                    </Button>
                  </div>
                </form>

                {error && (
                  <p role="alert" className="text-sm text-danger">
                    {error}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
                <Button variant="ghost" size="sm" disabled={pending} onClick={close}>
                  Cancel
                </Button>
                <Button size="sm" disabled={pending} onClick={save}>
                  {pending ? 'Saving…' : 'Save'}
                </Button>
              </div>
            </div>
          </Modal>,
          document.body
        )}
    </>
  );
};
