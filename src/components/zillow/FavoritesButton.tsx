'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createPortal } from 'react-dom';

import { saveZillowFavorites } from '@/api/zillow';
import { Button } from '@/components/Button';
import { Modal } from '@/components/peapod/Modal';
import { FavoriteTag, HeartIcon } from '@/components/zillow/FavoriteTags';
import { ZILLOW_FAVORITE_COLORS, ZILLOW_FAVORITE_LABEL_MAX, ZILLOW_FAVORITES_MAX } from '@/constants/zillow';
import type { ZillowFavorite, ZillowFavoriteColor, ZillowProperty } from '@/types/zillow';

const SWATCH: Record<ZillowFavoriteColor, string> = {
  emerald: 'bg-tag-emerald',
  sky: 'bg-tag-sky',
  violet: 'bg-tag-violet',
  amber: 'bg-tag-amber',
  rose: 'bg-tag-rose'
};

interface ColorPickerProps {
  value: ZillowFavoriteColor;
  onChange: (color: ZillowFavoriteColor) => void;
  label: string;
}

const ColorPicker = ({ value, onChange, label }: ColorPickerProps) => (
  <div role="radiogroup" aria-label={label} className="flex gap-1.5">
    {ZILLOW_FAVORITE_COLORS.map(color => (
      <button
        key={color}
        type="button"
        role="radio"
        aria-checked={value === color}
        aria-label={color}
        title={color}
        onClick={() => onChange(color)}
        className={`h-6 w-6 cursor-pointer rounded-full ${SWATCH[color]} focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
          value === color ? 'ring-2 ring-fg ring-offset-2 ring-offset-surface' : 'opacity-70 hover:opacity-100'
        }`}
      />
    ))}
  </div>
);

interface FavoritesButtonProps {
  property: ZillowProperty;
}

export const FavoritesButton = ({ property }: FavoritesButtonProps) => {
  const router = useRouter();
  const saved = property.favorites ?? [];
  const [open, setOpen] = useState(false);
  const [tags, setTags] = useState<ZillowFavorite[]>(saved);
  const [label, setLabel] = useState('');
  const [color, setColor] = useState<ZillowFavoriteColor>('emerald');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = () => {
    setTags(saved);
    setLabel('');
    setError(null);
    setOpen(true);
  };
  const close = () => !pending && setOpen(false);

  const add = () => {
    const text = label.trim();
    if (!text) return;
    if (tags.some(tag => tag.label.toLowerCase() === text.toLowerCase())) return setError('That one’s already on the list.');
    if (tags.length >= ZILLOW_FAVORITES_MAX) return setError(`Keep it to ${ZILLOW_FAVORITES_MAX} favorites.`);
    setTags([...tags, { label: text, color }]);
    setLabel('');
    setError(null);
  };

  const save = async () => {
    // A typed-but-not-added favorite still counts
    const text = label.trim();
    const next =
      text && !tags.some(tag => tag.label.toLowerCase() === text.toLowerCase()) && tags.length < ZILLOW_FAVORITES_MAX
        ? [...tags, { label: text, color }]
        : tags;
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
      <Button variant="secondary" size="sm" onClick={start} aria-label={`Favorite things about ${property.address}`}>
        <HeartIcon className="h-3.5 w-3.5 text-tag-rose" />
        {saved.length > 0 ? `Favorites (${saved.length})` : 'Favorites'}
      </Button>
      {typeof document !== 'undefined' &&
        createPortal(
          <Modal isOpen={open} onClose={close}>
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Favorite things about ${property.address}`}
              className="flex max-h-[85dvh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-xl border border-line bg-surface p-5 shadow-2xl"
            >
              <div>
                <h2 className="font-oswald text-2xl text-fg">Our favorite things</h2>
                <p className="text-sm text-muted">{property.address}</p>
              </div>

              {tags.length > 0 ? (
                <ul className="flex flex-col gap-2">
                  {tags.map((tag, index) => (
                    <li key={tag.label} className="flex flex-wrap items-center justify-between gap-2">
                      <FavoriteTag tag={tag} />
                      <div className="flex items-center gap-2">
                        <ColorPicker
                          value={tag.color}
                          label={`Color for ${tag.label}`}
                          onChange={next => setTags(tags.map((t, i) => (i === index ? { ...t, color: next } : t)))}
                        />
                        <button
                          type="button"
                          onClick={() => setTags(tags.filter((_, i) => i !== index))}
                          aria-label={`Remove ${tag.label}`}
                          className="cursor-pointer rounded-lg px-2 py-1 text-lg leading-none text-muted hover:text-danger"
                        >
                          ×
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-subtle">Nothing yet. Add what you love about this place.</p>
              )}

              <form
                onSubmit={event => {
                  event.preventDefault();
                  add();
                }}
                className="flex flex-col gap-2 border-t border-line pt-4"
              >
                <div className="flex gap-2">
                  <input
                    value={label}
                    onChange={event => setLabel(event.target.value)}
                    maxLength={ZILLOW_FAVORITE_LABEL_MAX}
                    placeholder="Big kitchen, fenced yard…"
                    aria-label="New favorite"
                    autoFocus
                    className="min-w-0 flex-1 rounded-lg border border-line bg-surface-raised px-3 py-2 text-base text-fg placeholder:text-subtle focus:border-focus focus:outline-none"
                  />
                  <Button type="submit" variant="secondary" size="sm" disabled={!label.trim()}>
                    Add
                  </Button>
                </div>
                <ColorPicker value={color} onChange={setColor} label="Color for the new favorite" />
              </form>

              {error && (
                <p role="alert" className="text-sm text-danger">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2">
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
