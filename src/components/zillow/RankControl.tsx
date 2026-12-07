'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { clearPropertyRank, setPropertyRank } from '@/api/propertyRankings';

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

  const start = () => {
    setValue(current != null ? String(current) : '');
    setFailed(false);
    setEditing(true);
  };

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

  if (!editing) {
    return (
      <button
        type="button"
        onClick={start}
        aria-label={current != null ? `Rank ${current}, change rank for ${address}` : `Rank ${address}`}
        className={`relative z-10 cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
          current != null
            ? 'bg-accent text-on-accent hover:bg-accent-hover'
            : 'border border-line bg-surface text-muted hover:text-fg'
        }`}
      >
        {current != null ? `#${current}` : '+ Rank'}
      </button>
    );
  }

  return (
    <form
      onSubmit={event => {
        event.preventDefault();
        save();
      }}
      className="relative z-10 flex items-center gap-1 rounded-full border border-line bg-surface p-0.5 shadow"
    >
      <input
        type="number"
        min={1}
        inputMode="numeric"
        value={value}
        onChange={event => setValue(event.target.value)}
        onKeyDown={event => event.key === 'Escape' && setEditing(false)}
        disabled={saving}
        aria-label={`Rank for ${address}`}
        aria-invalid={failed}
        autoFocus
        className={`w-12 rounded-full bg-surface-raised px-2 py-0.5 text-center text-sm text-fg focus:outline-none focus:ring-2 focus:ring-focus ${
          failed ? 'ring-2 ring-danger' : ''
        }`}
      />
      <button
        type="submit"
        disabled={saving}
        aria-label="Save rank"
        className="cursor-pointer rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-on-accent hover:bg-accent-hover disabled:opacity-60"
      >
        ✓
      </button>
      {current != null && (
        <button
          type="button"
          onClick={() => commit(null)}
          disabled={saving}
          aria-label="Clear rank"
          title="Clear rank"
          className="cursor-pointer rounded-full px-1.5 py-0.5 text-muted hover:text-danger disabled:opacity-60"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
          </svg>
        </button>
      )}
      <button
        type="button"
        onClick={() => setEditing(false)}
        aria-label="Cancel"
        className="cursor-pointer rounded-full px-2 py-0.5 text-xs text-muted hover:text-fg"
      >
        ✕
      </button>
    </form>
  );
};
