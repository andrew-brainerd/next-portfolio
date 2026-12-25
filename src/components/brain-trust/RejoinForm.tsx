'use client';

import { useCallback, useEffect, useState } from 'react';

import { listBrainTrustSeats } from '@/api/brainTrust';
import { Avatar } from '@/components/brain-trust/Avatar';
import { PHONE_LABEL, PHONE_PANEL, SMALL_BUTTON } from '@/components/brain-trust/phoneStyles';
import { BRAIN_TRUST_SEAT_POLL_MS } from '@/constants/brainTrust';
import type { BrainTrustSeats } from '@/types/brainTrust';

interface RejoinFormProps {
  code: string;
  busy: boolean;
  error?: string;
  onPick: (seat: string) => void;
  onBack: () => void;
}

// A phone the game doesn't know, for a game already under way: once it's paused, they say who they were (TB-35).
export const RejoinForm = ({ code, busy, error, onPick, onBack }: RejoinFormProps) => {
  const [found, setFound] = useState<BrainTrustSeats>();
  const [picked, setPicked] = useState<string>();

  const load = useCallback(async () => {
    const result = await listBrainTrustSeats(code);
    if (result.ok) setFound(result.data);
  }, [code]);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const id = setInterval(load, BRAIN_TRUST_SEAT_POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [load]);

  const seat = found?.seats.find(s => s.userId === picked);

  return (
    <div className="flex w-full flex-col gap-4 text-center short:gap-3">
      <p className={PHONE_LABEL}>Brain Trust · game {code}</p>
      <div className={`flex flex-col gap-4 ${PHONE_PANEL}`}>
        {found?.paused ? (
          <>
            <div>
              <h1 className="font-oswald text-3xl font-bold text-bt-cream">Which one were you?</h1>
              <p className="mt-1 text-bt-mist">You’ll get your score back.</p>
            </div>
            <ul className="flex flex-col gap-2">
              {found.seats.map(s => (
                <li key={s.userId}>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => (picked === s.userId ? onPick(s.userId) : setPicked(s.userId))}
                    className={`flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left font-semibold transition active:scale-95 disabled:cursor-default disabled:opacity-40 ${
                      picked === s.userId ? 'border-bt-gold bg-bt-gold text-bt-night' : 'border-bt-line/40 bg-bt-night/70 text-bt-cream'
                    }`}
                  >
                    <Avatar player={s} animals={undefined} className="w-11" />
                    <span className="min-w-0 flex-1 text-lg break-words">
                      {picked === s.userId ? `Tap again to play as ${s.displayName}` : s.displayName}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="text-sm text-bt-mist" aria-live="polite">
              {seat ? `If ${seat.displayName} is on another phone, that phone drops out.` : 'Tap your name.'}
            </p>
          </>
        ) : (
          <div role="status">
            <h1 className="font-oswald text-3xl font-bold text-bt-cream">This game has started</h1>
            <p className="mt-2 text-bt-mist">
              Were you playing? Ask someone to pause the game. Then you can pick your name here and get your score back.
            </p>
          </div>
        )}
      </div>
      {error && <p className="text-bt-wrong">{error}</p>}
      <button type="button" className={`${SMALL_BUTTON} self-center`} onClick={onBack}>
        Back
      </button>
    </div>
  );
};
