'use client';

import { useState } from 'react';

import { createBoardNote, removeBoardNote, updateBoardNote } from '@/api/board';
import type { BoardNote } from '@/types/board';

interface BoardNotesPanelProps {
  notes: BoardNote[];
  onChange: () => void | Promise<void>;
}

const CHIP_COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'violet', 'white'];

const CHIP_HEX: Record<string, string> = {
  red: '#d3222a',
  orange: '#e5651f',
  yellow: '#f2b31c',
  green: '#3a9c46',
  blue: '#1160c4',
  violet: '#6f3aa0',
  white: '#eceadf'
};

export const BoardNotesPanel = ({ notes, onChange }: BoardNotesPanelProps) => {
  const [text, setText] = useState('');
  const [color, setColor] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (action: () => Promise<unknown>, message: string) => {
    setError('');
    try {
      await action();
    } catch {
      setError(message);
    }
    await onChange();
  };

  const add = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    await run(async () => {
      await createBoardNote({ text, color: color || null });
      setText('');
      setColor('');
    }, 'Couldn’t add that note. Try again.');
    setBusy(false);
  };

  const toggle = (note: BoardNote) =>
    run(() => updateBoardNote(note.id, { enabled: !note.enabled }), 'Couldn’t change that note. Try again.');

  const remove = (note: BoardNote) =>
    run(() => removeBoardNote(note.id), 'Couldn’t delete that note. Try again.');

  return (
    <div className="w-full rounded-2xl border border-line bg-surface p-4" style={{ maxWidth: 'min(96vw, 1080px)' }}>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted">Notes</h2>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && add()}
          placeholder="Add a note…"
          maxLength={200}
          className="min-w-0 flex-1 rounded-lg border border-line bg-surface-raised px-3 py-2 text-sm text-fg placeholder:text-subtle focus:border-focus focus:outline-none"
        />
        <select
          value={color}
          onChange={e => setColor(e.target.value)}
          aria-label="Note accent color"
          className="rounded-lg border border-line bg-surface-raised px-2 py-2 text-sm text-fg focus:border-focus focus:outline-none"
        >
          <option value="">No color</option>
          {CHIP_COLORS.map(c => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={add}
          disabled={busy || !text.trim()}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover disabled:opacity-40"
        >
          Add
        </button>
      </div>

      {error && <p className="mb-3 text-sm text-danger">{error}</p>}

      {notes.length === 0 ? (
        <p className="text-sm text-subtle">No notes yet. Add one above and it joins the rotation.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {notes.map(note => (
            <li
              key={note.id}
              className="flex items-center gap-3 rounded-lg border border-line bg-surface-raised px-3 py-2"
            >
              {note.color ? (
                <span
                  className="h-3 w-3 shrink-0 rounded-sm"
                  style={{ background: CHIP_HEX[note.color] ?? '#888' }}
                  aria-hidden
                />
              ) : (
                <span className="h-3 w-3 shrink-0" aria-hidden />
              )}
              <span className={`flex-1 truncate text-sm ${note.enabled ? 'text-fg' : 'text-subtle line-through'}`}>
                {note.text}
              </span>
              <button
                type="button"
                onClick={() => toggle(note)}
                className="rounded px-2 py-1 text-xs text-muted hover:bg-line"
              >
                {note.enabled ? 'Hide' : 'Show'}
              </button>
              <button
                type="button"
                onClick={() => remove(note)}
                aria-label={`Delete note ${note.text}`}
                className="rounded px-2 py-1 text-xs text-danger hover:bg-danger/10"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
