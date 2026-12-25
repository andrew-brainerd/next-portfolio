'use client';

import { useState } from 'react';

import { updateBuzzedLook } from '@/api/buzzed';
import { PlayerBadge } from '@/components/buzzed/PlayerBadge';
import { BRAIN_TRUST_AVATAR_COLORS, BRAIN_TRUST_AVATARS } from '@/constants/brainTrust';
import { saveLook } from '@/utils/buzzedLook';
import type { BuzzedGame, BuzzedLook } from '@/types/buzzed';

interface LookPickerProps {
  game: BuzzedGame;
  currentUserId: string;
  onChange: (game: BuzzedGame) => void;
}

const CHOSEN = 'ring-3 ring-accent ring-offset-2 ring-offset-surface';

// This player's animal and buzzer color, saved as soon as they're tapped.
export const LookPicker = ({ game, currentUserId, onChange }: LookPickerProps) => {
  const [saving, setSaving] = useState<BuzzedLook>();
  const [failed, setFailed] = useState(false);

  const me = game.players.find(p => p.userId === currentUserId);
  if (!me) return null;

  const mine = { avatar: me.avatar, color: me.color, ...saving };
  const others = game.players.filter(p => p.userId !== currentUserId);
  const everyColorTaken = BRAIN_TRUST_AVATAR_COLORS.every(c => others.some(p => p.color === c.value));

  const save = async (look: BuzzedLook) => {
    setSaving(look);
    setFailed(false);
    try {
      onChange(await updateBuzzedLook(game.id, look));
      saveLook(look);
    } catch {
      setFailed(true);
    } finally {
      setSaving(undefined);
    }
  };

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <h2 className="mb-3 text-sm font-medium text-muted">Your animal</h2>
      <div className="grid grid-cols-6 gap-2.5 sm:grid-cols-8">
        {BRAIN_TRUST_AVATARS.map(({ id, label }) => {
          const holder = others.find(p => p.avatar === id);
          return (
            <button
              key={id}
              type="button"
              aria-label={holder ? `${label}, taken by ${holder.displayName}` : label}
              aria-pressed={mine.avatar === id}
              disabled={!!holder || !!saving}
              onClick={() => save({ avatar: id })}
              className={`cursor-pointer rounded-full transition active:scale-95 disabled:cursor-default ${
                holder ? 'opacity-25 grayscale' : ''
              } ${mine.avatar === id ? CHOSEN : ''}`}
            >
              <PlayerBadge player={{ avatar: id, color: mine.color }} className="w-full" />
            </button>
          );
        })}
      </div>

      <h2 className="mt-4 mb-3 text-sm font-medium text-muted">Your buzzer color</h2>
      <div className="grid grid-cols-6 gap-2.5 sm:grid-cols-12">
        {BRAIN_TRUST_AVATAR_COLORS.map(({ id, label, value }) => {
          const taken = !everyColorTaken && others.some(p => p.color === value);
          return (
            <button
              key={id}
              type="button"
              aria-label={taken ? `${label}, taken` : label}
              aria-pressed={mine.color === value}
              disabled={taken || !!saving}
              onClick={() => save({ color: value })}
              style={{ backgroundColor: value }}
              className={`mx-auto aspect-square w-full max-w-11 cursor-pointer rounded-full transition active:scale-95 disabled:cursor-default ${
                taken ? 'scale-50 opacity-40' : ''
              } ${mine.color === value ? CHOSEN : ''}`}
            />
          );
        })}
      </div>

      {failed && <p className="mt-3 text-sm text-danger">That didn’t save. Someone may have just picked it.</p>}
    </div>
  );
};
