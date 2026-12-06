'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { setPropertyRank } from '@/api/propertyRankings';

interface RankControlProps {
  address: string;
  rank: number | null;
  onSaved?: (rank: number) => void;
}

export const RankControl = ({ address, rank, onSaved }: RankControlProps) => {
  const router = useRouter();
  const [current, setCurrent] = useState(rank);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const start = () => {
    setValue(current != null ? String(current) : '');
    setFailed(false);
    setEditing(true);
  };

  const save = async () => {
    const next = Number(value);
    if (!Number.isInteger(next) || next < 1) return;
    if (next === current) return setEditing(false);
    setSaving(true);
    const result = await setPropertyRank(address, next).catch(() => ({ success: false }));
    setSaving(false);
    if (!result.success) return setFailed(true);
    setCurrent(next);
    setEditing(false);
    onSaved?.(next);
    router.refresh();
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
