'use client';

import { useState } from 'react';

import { controlBrainTrustGame } from '@/api/brainTrust';
import type { BrainTrustControlAction, BrainTrustGame } from '@/types/brainTrust';

interface OwnerControlsProps {
  game: BrainTrustGame;
  onChange: () => void;
  className?: string;
  buttonClassName?: string;
}

// Pause, resume and skip (TB-26). Kicking lives on the player list.
export const OwnerControls = ({ game, onChange, className = '', buttonClassName = '' }: OwnerControlsProps) => {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();
  if (game.status === 'lobby' || game.status === 'completed') return null;

  const run = async (action: BrainTrustControlAction) => {
    setBusy(true);
    const result = await controlBrainTrustGame(game.id, action);
    setBusy(false);
    setMessage(result.ok ? undefined : result.message);
    onChange();
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button type="button" disabled={busy} className={buttonClassName} onClick={() => run(game.paused ? 'resume' : 'pause')}>
        {game.paused ? 'Resume' : 'Pause'}
      </button>
      <button type="button" disabled={busy || game.paused} className={buttonClassName} onClick={() => run('skip')}>
        Skip
      </button>
      {message && <span className="text-bt-wrong">{message}</span>}
    </div>
  );
};
