'use client';

import { useState } from 'react';

import { updateBrainTrustInterests } from '@/api/brainTrust';
import { TopicBox } from '@/components/brain-trust/TopicBox';
import { PHONE_LABEL, PHONE_PANEL, SMALL_BUTTON } from '@/components/brain-trust/phoneStyles';
import { BRAIN_TRUST_LIMITS } from '@/constants/brainTrust';
import type { BrainTrustPlayer } from '@/types/brainTrust';

interface PhoneTopicsProps {
  gameId: string;
  player: BrainTrustPlayer;
  familyFriendly: boolean;
  onChange: () => void;
}

// A player's topics for this game, editable from the phone while the game is in the lobby (spec TK-07).
export const PhoneTopics = ({ gameId, player, familyFriendly, onChange }: PhoneTopicsProps) => {
  const max = player.guest ? BRAIN_TRUST_LIMITS.guestInterests : BRAIN_TRUST_LIMITS.interests;
  const labels = player.interests.map(i => i.label);
  const refused = player.refusedInterests ?? [];
  // Editing starts from everything the player typed, refused topics included, so saving never drops them.
  const typed = [...labels, ...refused].slice(0, max);
  const [draft, setDraft] = useState<string[]>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const startEditing = () => {
    setError(undefined);
    setDraft(typed);
  };

  const save = async () => {
    if (!draft) return;
    setBusy(true);
    setError(undefined);
    const result = await updateBrainTrustInterests(gameId, draft);
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setDraft(undefined);
    onChange();
  };

  return (
    <div className={`w-full text-left ${PHONE_PANEL}`}>
      {!draft && (
        <div className="flex items-center justify-between gap-2">
          <p className={PHONE_LABEL}>Your topics</p>
          <button type="button" className={SMALL_BUTTON} onClick={startEditing}>
            Edit
          </button>
        </div>
      )}
      {draft ? (
        <div className="flex flex-col gap-2">
          <TopicBox initial={typed} max={max} onChange={setDraft} />
          <div className="mt-1 flex justify-end gap-2">
            <button type="button" disabled={busy} className={SMALL_BUTTON} onClick={() => setDraft(undefined)}>
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={save}
              className="min-h-11 cursor-pointer rounded-full bg-bt-gold px-5 font-oswald text-sm font-bold text-bt-night disabled:opacity-40"
            >
              {busy ? 'Saving…' : 'Save'}
            </button>
          </div>
          {familyFriendly && (
            <p className="text-xs text-bt-mist">This game is family-friendly, so adult topics won’t be used.</p>
          )}
          {!player.guest && <p className="text-xs text-bt-mist">Saved to your profile for next time too.</p>}
        </div>
      ) : labels.length || refused.length ? (
        <>
          <ul className="mt-3 flex flex-wrap gap-2">
            {labels.map(label => (
              <li key={label} className="max-w-full truncate rounded-full bg-bt-teal px-3 py-1 text-sm">
                {label}
              </li>
            ))}
          </ul>
          {refused.length > 0 && (
            <p className="mt-2 text-sm text-bt-coral">
              Not used in this game: {refused.join(', ')}. It’s family-friendly, so adult topics are left out.
            </p>
          )}
        </>
      ) : (
        <p className="mt-2 text-sm text-bt-mist">No topics yet. Add some and questions will be written for you.</p>
      )}
      {error && <p className="mt-2 text-sm text-bt-wrong">{error}</p>}
    </div>
  );
};
