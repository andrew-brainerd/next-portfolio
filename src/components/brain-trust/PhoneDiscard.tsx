'use client';

import { useEffect, useState } from 'react';

import { voteBrainTrustDiscard } from '@/api/brainTrust';
import { SMALL_BUTTON } from '@/components/brain-trust/phoneStyles';
import { discardLine } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

const CONFIRM_MS = 3_000;

interface PhoneDiscardProps {
  game: BrainTrustGame;
  userId: string;
  onChange: () => void;
}

// The vote to throw out a paused game and start over with the same players (spec TB-38).
export const PhoneDiscard = ({ game, userId, onChange }: PhoneDiscardProps) => {
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string>();
  const voted = !!game.discard?.userIds.includes(userId);

  useEffect(() => {
    if (!confirming) return undefined;
    const id = setTimeout(() => setConfirming(false), CONFIRM_MS);
    return () => clearTimeout(id);
  }, [confirming]);

  const vote = async () => {
    if (!voted && !confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    setBusy(true);
    const result = await voteBrainTrustDiscard(game.id, !voted);
    setBusy(false);
    setError(result.ok ? undefined : result.message);
    onChange();
  };

  if (!game.discard) return null;
  return (
    <div className="flex flex-col items-center gap-2">
      <p aria-live="polite" className="text-sm text-bt-mist">
        {discardLine(game) ?? 'Want to start over? If most players agree, this game won’t count.'}
      </p>
      <button type="button" disabled={busy} onClick={vote} className={SMALL_BUTTON}>
        {voted ? 'Take back my vote' : confirming ? 'Tap again to vote' : 'Discard this game'}
      </button>
      {error && <p className="text-sm text-bt-wrong">{error}</p>}
    </div>
  );
};
