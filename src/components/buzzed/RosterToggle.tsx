'use client';

import { useState } from 'react';

import { getBuzzedGame, joinBuzzedGame, leaveBuzzedRoster } from '@/api/buzzed';
import { isOnRoster } from '@/utils/buzzed';
import { savedLook } from '@/utils/buzzedLook';
import { guestDisplayName } from '@/utils/buzzedGuest';
import type { BuzzedGame } from '@/types/buzzed';

interface RosterToggleProps {
  game: BuzzedGame;
  currentUserId: string;
  onChange: (game: BuzzedGame) => void;
  className?: string;
}

export const RosterToggle = ({ game, currentUserId, onChange, className }: RosterToggleProps) => {
  const [pending, setPending] = useState(false);

  const playing = isOnRoster(game, currentUserId);

  const onToggle = async () => {
    setPending(true);
    try {
      if (playing) {
        await leaveBuzzedRoster(game.id);
      } else {
        await joinBuzzedGame(game.id, savedLook(), await guestDisplayName());
      }
      const fresh = await getBuzzedGame(game.id);
      if (fresh) onChange(fresh);
    } finally {
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      disabled={pending}
      onClick={onToggle}
      className={
        className ?? 'text-xs text-muted underline hover:text-fg disabled:opacity-50'
      }
    >
      {playing ? 'Sit out' : 'Join in'}
    </button>
  );
};
