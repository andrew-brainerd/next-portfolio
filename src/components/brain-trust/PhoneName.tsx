'use client';

import { useState } from 'react';

import { updateBrainTrustName } from '@/api/brainTrust';
import { PHONE_INPUT, PHONE_LABEL, PHONE_PANEL, SMALL_BUTTON } from '@/components/brain-trust/phoneStyles';
import { BRAIN_TRUST_GUEST_NAME_KEY, BRAIN_TRUST_LIMITS } from '@/constants/brainTrust';
import type { BrainTrustPlayer } from '@/types/brainTrust';

interface PhoneNameProps {
  gameId: string;
  player: BrainTrustPlayer;
  onChange: () => void;
}

// What the host calls this player, editable while the game is in the lobby (spec TB-71).
export const PhoneName = ({ gameId, player, onChange }: PhoneNameProps) => {
  const [draft, setDraft] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const editing = draft !== undefined;

  const close = () => {
    setDraft(undefined);
    setError(undefined);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const name = (draft ?? '').trim();
    setBusy(true);
    setError(undefined);
    const result = await updateBrainTrustName(gameId, name);
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    if (player.guest) localStorage.setItem(BRAIN_TRUST_GUEST_NAME_KEY, name);
    close();
    onChange();
  };

  return (
    <div className={`w-full text-left ${PHONE_PANEL}`}>
      {editing ? (
        <form onSubmit={save} className="flex flex-col gap-2.5">
          <label className="flex flex-col gap-2">
            <span className={PHONE_LABEL}>Your nickname</span>
            <input
              className={PHONE_INPUT}
              value={draft}
              maxLength={BRAIN_TRUST_LIMITS.displayName}
              autoComplete="nickname"
              autoFocus
              required={player.guest}
              placeholder={player.guest ? 'What should the host call you?' : 'Leave blank to use your account name'}
              onChange={event => setDraft(event.target.value)}
            />
          </label>
          {!player.guest && <p className="text-sm text-bt-mist">Saved for your next games too.</p>}
          {error && <p className="text-sm text-bt-wrong">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className={SMALL_BUTTON} disabled={busy} onClick={close}>
              Cancel
            </button>
            <button type="submit" className={SMALL_BUTTON} disabled={busy}>
              {busy ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      ) : (
        <div className="flex min-h-11 items-center justify-between gap-2">
          <div className="min-w-0">
            <p className={PHONE_LABEL}>Your name</p>
            <p className="truncate text-lg text-bt-cream">{player.displayName}</p>
          </div>
          <button type="button" className={SMALL_BUTTON} onClick={() => setDraft(player.displayName)}>
            Change
          </button>
        </div>
      )}
    </div>
  );
};
