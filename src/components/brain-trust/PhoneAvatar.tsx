import { useState } from 'react';

import { updateBrainTrustAvatar } from '@/api/brainTrust';
import { Avatar } from '@/components/brain-trust/Avatar';
import { PHONE_LABEL, PHONE_PANEL } from '@/components/brain-trust/phoneStyles';
import { BRAIN_TRUST_AVATAR_KEY, BRAIN_TRUST_AVATARS } from '@/constants/brainTrust';
import type { BrainTrustGame, BrainTrustPlayer } from '@/types/brainTrust';

interface PhoneAvatarProps {
  game: BrainTrustGame;
  player: BrainTrustPlayer;
  onChange: () => void;
}

// The animal that stands for this player, picked while the game is in the lobby (spec TB-04).
export const PhoneAvatar = ({ game, player, onChange }: PhoneAvatarProps) => {
  const [saving, setSaving] = useState<string>();
  const [error, setError] = useState<string>();
  const chosen = saving ?? player.avatar;
  const taken = new Map(game.players.filter(p => p.userId !== player.userId).map(p => [p.avatar, p.displayName]));

  const pick = async (id: string) => {
    setSaving(id);
    setError(undefined);
    const result = await updateBrainTrustAvatar(game.id, id);
    setSaving(undefined);
    if (result.ok) localStorage.setItem(BRAIN_TRUST_AVATAR_KEY, id);
    else setError(result.message);
    onChange();
  };

  return (
    <div className={`w-full ${PHONE_PANEL}`}>
      <p className={PHONE_LABEL}>Pick your animal</p>
      <div className="mt-3 grid grid-cols-6 gap-2">
        {BRAIN_TRUST_AVATARS.map(({ id, label }, i) => (
          <button
            key={id}
            type="button"
            aria-label={taken.has(id) ? `${label}, taken by ${taken.get(id)}` : label}
            aria-pressed={chosen === id}
            disabled={taken.has(id) || !!saving}
            onClick={() => pick(id)}
            className={`cursor-pointer rounded-full transition active:scale-95 disabled:cursor-default ${
              taken.has(id) ? 'opacity-25 grayscale' : ''
            } ${i === 12 ? 'col-start-2' : ''} ${chosen === id ? 'ring-3 ring-bt-gold ring-offset-2 ring-offset-bt-night' : ''}`}
          >
            <Avatar id={id} animals={game.settings.animals} className="w-full" />
          </button>
        ))}
      </div>
      {error && <p className="mt-2 text-sm text-bt-wrong">{error}</p>}
    </div>
  );
};
