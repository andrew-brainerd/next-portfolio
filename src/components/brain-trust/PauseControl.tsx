'use client';

import { useState } from 'react';

import { controlBrainTrustGame } from '@/api/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

interface PauseControlProps {
  game: BrainTrustGame;
  onChange: () => void;
}

const usePause = ({ game, onChange }: PauseControlProps) => {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();

  const run = async (action: 'pause' | 'resume') => {
    setBusy(true);
    const result = await controlBrainTrustGame(game.id, action);
    setBusy(false);
    // A 409 means someone else got there first.
    setMessage(result.ok || result.status === 409 ? undefined : result.message);
    onChange();
  };

  return { busy, message, run };
};

// The header's pause button, for every player.
export const PauseButton = (props: PauseControlProps) => {
  const { busy, message, run } = usePause(props);
  return (
    <button
      type="button"
      aria-label="Pause the game"
      title={message ?? 'Pause the game'}
      disabled={busy}
      onClick={() => run('pause')}
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full border-2 border-bt-line/40 text-bt-mist transition hover:text-bt-cream active:scale-95 disabled:cursor-default disabled:opacity-40 short:size-9"
    >
      <span className="h-4 w-1 rounded-full bg-current" />
      <span className="h-4 w-1 rounded-full bg-current" />
    </button>
  );
};

// Stands over a paused game with the way back in.
export const PausedBar = (props: PauseControlProps & { canResume: boolean }) => {
  const { busy, message, run } = usePause(props);
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
      <p className="font-oswald text-2xl text-bt-gold uppercase">Paused</p>
      {props.canResume && (
        <button
          type="button"
          disabled={busy}
          onClick={() => run('resume')}
          className="min-h-11 cursor-pointer rounded-full bg-bt-gold px-6 font-oswald text-lg font-bold text-bt-night transition active:scale-95 disabled:cursor-default disabled:opacity-40"
        >
          Resume
        </button>
      )}
      {message && <p className="w-full text-center text-bt-wrong">{message}</p>}
    </div>
  );
};
