'use client';

import { useState } from 'react';

import { controlBrainTrustGame } from '@/api/brainTrust';
import type { BrainTrustControlAction, BrainTrustGame } from '@/types/brainTrust';

interface OwnerControlsProps {
  game: BrainTrustGame;
  onChange: () => void;
  className?: string;
  buttonClassName?: string;
  // Off where every player already has a pause button.
  canPause?: boolean;
}

// Pause, resume, skip (TB-26) and end the game (TK-05). Kicking lives on the player list.
export const OwnerControls = ({ game, onChange, className = '', buttonClassName = '', canPause = true }: OwnerControlsProps) => {
  const [busy, setBusy] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [message, setMessage] = useState<string>();
  if (game.status === 'completed') return null;
  const lobby = game.status === 'lobby';

  const run = async (action: BrainTrustControlAction) => {
    setBusy(true);
    const result = await controlBrainTrustGame(game.id, action);
    setBusy(false);
    setConfirmEnd(false);
    setMessage(result.ok ? undefined : result.message);
    onChange();
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {!lobby && (
        <>
          {canPause && (
            <button
              type="button"
              disabled={busy}
              className={buttonClassName}
              onClick={() => run(game.paused ? 'resume' : 'pause')}
            >
              {game.paused ? 'Resume' : 'Pause'}
            </button>
          )}
          <button type="button" disabled={busy || game.paused} className={buttonClassName} onClick={() => run('skip')}>
            Skip
          </button>
        </>
      )}
      {confirmEnd ? (
        <>
          <button type="button" disabled={busy} className={buttonClassName} onClick={() => run('end')}>
            Yes, end it
          </button>
          <button type="button" disabled={busy} className={buttonClassName} onClick={() => setConfirmEnd(false)}>
            Cancel
          </button>
        </>
      ) : (
        <button type="button" disabled={busy} className={buttonClassName} onClick={() => setConfirmEnd(true)}>
          End game
        </button>
      )}
      {message && <span className="text-bt-wrong">{message}</span>}
    </div>
  );
};
