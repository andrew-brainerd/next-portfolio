'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { clearPropertyRank, setPropertyRank } from '@/api/propertyRankings';

const POPOVER_WIDTH = 224;
// Keeps the pop-out off the edge of the screen
const VIEWPORT_MARGIN = 8;

interface RankControlProps {
  address: string;
  rank: number | null;
}

export const RankControl = ({ address, rank }: RankControlProps) => {
  const router = useRouter();
  // A save shows right away; once the page refetches, `rank` moves off `base` and the server's rank wins
  const [saved, setSaved] = useState<{ value: number | null; base: number | null } | null>(null);
  const current = saved && saved.base === rank ? saved.value : rank;
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLFormElement>(null);

  const close = () => setEditing(false);

  const start = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition({
      top: rect.bottom + 6,
      left: Math.max(VIEWPORT_MARGIN, Math.min(rect.left, window.innerWidth - POPOVER_WIDTH - VIEWPORT_MARGIN))
    });
    setValue(current != null ? String(current) : '');
    setFailed(false);
    setEditing(true);
  };

  // Closes on Escape, a click outside, or a scroll (which would leave it floating away from its chip)
  useEffect(() => {
    if (!editing) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && setEditing(false);
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!popoverRef.current?.contains(target) && !buttonRef.current?.contains(target)) setEditing(false);
    };
    const onScroll = (event: Event) => {
      if (!popoverRef.current?.contains(event.target as Node)) setEditing(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', close);
    };
  }, [editing]);

  // null clears the rank
  const commit = async (next: number | null) => {
    if (next === current) return setEditing(false);
    setSaving(true);
    const result = await (next === null ? clearPropertyRank(address) : setPropertyRank(address, next)).catch(() => ({
      success: false
    }));
    setSaving(false);
    if (!result.success) return setFailed(true);
    setSaved({ value: next, base: rank });
    setEditing(false);
    // Other homes may have moved to make room
    router.refresh();
  };

  const save = () => {
    const next = value.trim() === '' ? null : Number(value);
    if (next === null || (Number.isInteger(next) && next >= 1)) commit(next);
  };

  const chip = (
    <button
      ref={buttonRef}
      type="button"
      onClick={() => (editing ? close() : start())}
      aria-label={current != null ? `Rank ${current}, change rank for ${address}` : `Rank ${address}`}
      aria-expanded={editing}
      aria-haspopup="dialog"
      className={`relative z-10 cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
        current != null
          ? 'bg-accent text-on-accent hover:bg-accent-hover'
          : 'border border-line bg-surface text-muted hover:text-fg'
      }`}
    >
      {current != null ? `#${current}` : '+ Rank'}
    </button>
  );

  return (
    <>
      {chip}
      {editing &&
        position &&
        createPortal(
          <form
            ref={popoverRef}
            role="dialog"
            aria-label={`Rank ${address}`}
            onSubmit={event => {
              event.preventDefault();
              save();
            }}
            style={{ top: position.top, left: position.left, width: POPOVER_WIDTH }}
            className="fixed z-50 flex flex-col gap-2 rounded-xl border border-line bg-surface p-3 text-left shadow-2xl"
          >
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              Rank
              <input
                type="number"
                min={1}
                inputMode="numeric"
                value={value}
                onChange={event => setValue(event.target.value)}
                disabled={saving}
                aria-invalid={failed}
                autoFocus
                placeholder="1"
                className={`rounded-lg border border-line bg-surface-raised px-3 py-2 text-base text-fg focus:border-focus focus:outline-none ${
                  failed ? 'border-danger' : ''
                }`}
              />
            </label>
            {failed && <p className="text-xs text-danger">Couldn’t save. Try again.</p>}
            <p className="text-xs text-subtle">Homes at that rank and below move down one.</p>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
              {current != null && (
                <button
                  type="button"
                  onClick={() => commit(null)}
                  disabled={saving}
                  className="cursor-pointer rounded-lg px-2 py-1.5 text-sm text-muted hover:text-danger disabled:opacity-60"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={close}
                className="ml-auto cursor-pointer rounded-lg px-2 py-1.5 text-sm text-muted hover:text-fg"
              >
                Cancel
              </button>
            </div>
          </form>,
          document.body
        )}
    </>
  );
};
