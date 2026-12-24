'use client';

import { useState } from 'react';
import Link from 'next/link';

import { rematchBrainTrustGame, voteBrainTrustAgain } from '@/api/brainTrust';
import { GOLD_BUTTON, SMALL_BUTTON } from '@/components/brain-trust/phoneStyles';
import { brainTrustRematchSettingsRoute } from '@/constants/routes';
import { againLine } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

interface PhoneAgainProps {
  game: BrainTrustGame;
  userId: string;
  isPlayer: boolean;
  isOwner: boolean;
  onChange: () => void;
  onRematch: (joinCode: string) => void;
}

// The vote to play again (spec TB-30). The host can also go ahead without waiting for everyone.
export const PhoneAgain = ({ game, userId, isPlayer, isOwner, onChange, onRematch }: PhoneAgainProps) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const { again, rematch } = game;
  const voted = !!again?.inUserIds.includes(userId);

  const vote = async (isIn: boolean) => {
    setBusy(true);
    const result = await voteBrainTrustAgain(game.id, isIn);
    setBusy(false);
    setError(result.ok ? undefined : result.message);
    onChange();
  };

  const startNow = async () => {
    setBusy(true);
    const result = await rematchBrainTrustGame(game.id);
    setBusy(false);
    if (result.ok) onRematch(result.data.joinCode);
    else setError(result.message);
  };

  if (rematch) {
    return (
      <button type="button" onClick={() => onRematch(rematch.joinCode)} className={`${GOLD_BUTTON} mt-auto`}>
        Join the rematch
      </button>
    );
  }

  return (
    <div className="mt-auto flex flex-col items-center gap-3 text-center">
      <p aria-live="polite">{againLine(game)}</p>
      {isPlayer && !voted && (
        <button type="button" disabled={busy} onClick={() => vote(true)} className={GOLD_BUTTON}>
          I&apos;m in
        </button>
      )}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {isPlayer && voted && (
          <button type="button" disabled={busy} onClick={() => vote(false)} className={SMALL_BUTTON}>
            Not this time
          </button>
        )}
        {isOwner && (
          <>
            <button type="button" disabled={busy} onClick={startNow} className={SMALL_BUTTON}>
              {isPlayer ? 'Go without waiting' : 'Play again'}
            </button>
            <Link href={brainTrustRematchSettingsRoute(game.id)} className="font-oswald text-bt-gold underline">
              Change settings
            </Link>
          </>
        )}
      </div>
      {error && <p className="text-bt-wrong">{error}</p>}
    </div>
  );
};
