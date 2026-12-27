import { useState } from 'react';

import { lockInBrainTrust, updateBrainTrustAvatar } from '@/api/brainTrust';
import { Avatar, avatarColorId } from '@/components/brain-trust/Avatar';
import { GOLD_BUTTON, PHONE_LABEL, PHONE_PANEL, SMALL_BUTTON } from '@/components/brain-trust/phoneStyles';
import {
  BRAIN_TRUST_AVATAR_COLOR_KEY,
  BRAIN_TRUST_AVATAR_COLORS,
  BRAIN_TRUST_AVATAR_KEY,
  BRAIN_TRUST_AVATAR_RING,
  BRAIN_TRUST_AVATARS
} from '@/constants/brainTrust';
import type { BrainTrustGame, BrainTrustPlayer } from '@/types/brainTrust';

interface PhoneAvatarProps {
  game: BrainTrustGame;
  player: BrainTrustPlayer;
  onChange: () => void | Promise<void>;
}

type Pick = { avatar?: string; avatarColor?: string };

const CHOSEN = 'ring-3 ring-bt-gold ring-offset-2 ring-offset-bt-night';

// The animal that stands for this player and the color behind it, picked while the game is in the lobby (TB-04).
export const PhoneAvatar = ({ game, player, onChange }: PhoneAvatarProps) => {
  const [saving, setSaving] = useState<Pick>();
  const [error, setError] = useState<string>();
  const [changing, setChanging] = useState(false);
  const [locking, setLocking] = useState(false);
  const mine = { avatar: player.avatar, avatarColor: player.avatarColor, ...saving };
  const taken = new Map(game.players.filter(p => p.userId !== player.userId).map(p => [p.avatar, p.displayName]));

  const save = async (pick: Pick) => {
    setSaving(pick);
    setError(undefined);
    const result = await updateBrainTrustAvatar(game.id, pick);
    if (result.ok) {
      if (pick.avatar) localStorage.setItem(BRAIN_TRUST_AVATAR_KEY, pick.avatar);
      if (pick.avatarColor) localStorage.setItem(BRAIN_TRUST_AVATAR_COLOR_KEY, pick.avatarColor);
    } else setError(result.message);
    // Holds the pick until the refreshed game has it, or the old one shows for a moment.
    await onChange();
    setSaving(undefined);
  };

  // Their questions get written from here on (spec TK-22).
  const lock = async () => {
    setChanging(false);
    if (!player.picking) return;
    setLocking(true);
    const result = await lockInBrainTrust(game.id);
    setError(result.ok ? undefined : result.message);
    await onChange();
    setLocking(false);
  };

  if (!player.picking && !changing) {
    return (
      <div className={`flex w-full items-center gap-3 text-left ${PHONE_PANEL}`}>
        <Avatar player={mine} animals={game.settings.animals} className="w-12" />
        <p className={`flex-1 ${PHONE_LABEL}`}>Locked in</p>
        <button type="button" className={SMALL_BUTTON} onClick={() => setChanging(true)}>
          Change
        </button>
      </div>
    );
  }

  return (
    <div className={`w-full ${PHONE_PANEL}`}>
      <p className={PHONE_LABEL}>Pick your animal</p>
      <div className="mt-3 grid grid-cols-6 gap-2">
        {BRAIN_TRUST_AVATARS.map(({ id, label }, i) => (
          <button
            key={id}
            type="button"
            aria-label={taken.has(id) ? `${label}, taken by ${taken.get(id)}` : label}
            aria-pressed={mine.avatar === id}
            disabled={taken.has(id) || !!saving}
            onClick={() => save({ avatar: id })}
            className={`cursor-pointer rounded-full transition active:scale-95 disabled:cursor-default ${
              taken.has(id) ? 'opacity-25 grayscale' : ''
            } ${i === 12 ? 'col-start-2' : ''} ${mine.avatar === id ? CHOSEN : ''}`}
          >
            <Avatar player={{ avatar: id, avatarColor: mine.avatarColor }} animals={game.settings.animals} className="w-full" />
          </button>
        ))}
      </div>
      <p className={`mt-4 ${PHONE_LABEL}`}>Pick your color</p>
      <div className="mt-3 grid grid-cols-6 gap-2">
        {BRAIN_TRUST_AVATAR_COLORS.map(({ id, label, value }) => (
          <button
            key={id}
            type="button"
            aria-label={label}
            aria-pressed={avatarColorId(mine) === id}
            disabled={!!saving}
            onClick={() => save({ avatarColor: id })}
            style={{ backgroundColor: value, borderColor: BRAIN_TRUST_AVATAR_RING }}
            className={`aspect-square cursor-pointer rounded-full border-2 transition active:scale-95 disabled:cursor-default ${
              avatarColorId(mine) === id ? CHOSEN : ''
            }`}
          />
        ))}
      </div>
      {error && <p className="mt-2 text-sm text-bt-wrong">{error}</p>}
      {player.picking && <p className="mt-4 text-sm text-bt-mist">Your questions get written once you lock in.</p>}
      <button type="button" disabled={!!saving || locking} onClick={lock} className={`mt-4 ${GOLD_BUTTON}`}>
        Lock in
      </button>
    </div>
  );
};
