'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { TopicBox } from '@/components/brain-trust/TopicBox';
import { SMALL_BUTTON } from '@/components/brain-trust/phoneStyles';
import type { BrainTrustColors } from '@/types/brainTrust';

interface TopicsViewProps {
  colors?: BrainTrustColors;
  initial: string[];
  max: number;
  notes?: string[];
  busy?: boolean;
  error?: string;
  onDone: (topics: string[]) => void;
  onCancel: () => void;
}

// A full screen for adding topics, with the box at the top so the keyboard never covers it (spec TH-10).
export const TopicsView = ({ colors, initial, max, notes = [], busy = false, error, onDone, onCancel }: TopicsViewProps) => {
  const [topics, setTopics] = useState(initial);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  // In the body, because the panels' backdrop blur would otherwise trap a fixed element inside them.
  return createPortal(
    <div
      data-bt-colors={colors}
      role="dialog"
      aria-modal="true"
      aria-label="Your topics"
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-bt-night text-bt-cream"
    >
      <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-8 text-left">
        <div className="flex items-center justify-between gap-2">
          <button type="button" disabled={busy} className={SMALL_BUTTON} onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onDone(topics)}
            className="min-h-11 cursor-pointer rounded-full bg-bt-gold px-6 font-oswald text-base font-bold text-bt-night disabled:opacity-40"
          >
            {busy ? 'Saving…' : 'Done'}
          </button>
        </div>
        <p className="font-oswald text-2xl font-bold">What do you know a lot about?</p>
        <TopicBox initial={initial} max={max} onChange={setTopics} />
        {error && <p className="text-sm text-bt-wrong">{error}</p>}
        {notes.map(note => (
          <p key={note} className="text-sm text-bt-mist">
            {note}
          </p>
        ))}
      </div>
    </div>,
    document.body
  );
};
