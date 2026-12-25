'use client';

import { useState } from 'react';

import { wagerBrainTrustQuestion } from '@/api/brainTrust';
import { PhoneLocked } from '@/components/brain-trust/PhoneLocked';
import { GOLD_BUTTON, PHONE_LABEL, PHONE_PANEL, SMALL_BUTTON } from '@/components/brain-trust/phoneStyles';
import { betSteps, formatPoints, remainingMs } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

interface PhoneWagerProps {
  game: BrainTrustGame;
  now: number;
  onChange: () => void | Promise<void>;
}

const STEP = 50;
const STEP_NAMES = ['None', '¼', '½', 'Max'];

// All In: bet on the topic before the question shows (spec TB-36).
export const PhoneWager = ({ game, now, onChange }: PhoneWagerProps) => {
  const q = game.question!;
  const max = game.wager?.max ?? 0;
  const steps = betSteps(max);
  const [amount, setAmount] = useState(steps[2]!);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  const mine = game.wager?.mine;
  const total = Math.max(1, (game.current?.phaseEndsAt ?? 0) - (game.current?.phaseStartedAt ?? 0));
  const round = 'size-14 shrink-0 cursor-pointer rounded-full border-2 border-bt-line/40 text-3xl font-bold text-bt-cream transition active:scale-90 disabled:cursor-default disabled:opacity-40';

  const place = async () => {
    setSending(true);
    setError(undefined);
    const result = await wagerBrainTrustQuestion(game.id, q.round, q.index, amount);
    if (!result.ok) setError(result.message);
    await onChange();
    setSending(false);
  };

  return (
    <div className="flex flex-1 animate-fade-in-up flex-col justify-center gap-4 text-center short:gap-2">
      <div>
        <p className={PHONE_LABEL}>Place your bet</p>
        <p className="mt-1 font-oswald text-[clamp(2rem,9vw,3.25rem)] leading-tight font-bold break-words text-bt-gold">{q.topic}</p>
      </div>
      {!game.wager ? (
        <p className="text-bt-mist">Bets are going in.</p>
      ) : mine !== undefined ? (
        <PhoneLocked title={mine ? `You bet ${formatPoints(mine)}` : 'No bet'} note="Waiting for everyone else." />
      ) : (
        <>
          <div className={`flex flex-col gap-4 short:gap-2 ${PHONE_PANEL}`}>
            <div className="flex items-center justify-between gap-3">
              <button type="button" aria-label="Bet less" className={round} disabled={amount <= 0 || sending} onClick={() => setAmount(Math.max(0, amount - STEP))}>
                −
              </button>
              <p aria-live="polite" className="font-oswald text-[clamp(2.75rem,14vw,4.5rem)] leading-none font-bold tabular-nums">
                {formatPoints(amount)}
              </p>
              <button type="button" aria-label="Bet more" className={round} disabled={amount >= max || sending} onClick={() => setAmount(Math.min(max, amount + STEP))}>
                +
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {STEP_NAMES.map((name, i) => (
                <button key={name} type="button" className={SMALL_BUTTON} disabled={sending} onClick={() => setAmount(steps[i]!)}>
                  {name}
                </button>
              ))}
            </div>
            <p className="text-sm text-bt-mist">Right adds your bet. Wrong or no answer takes it away.</p>
          </div>
          <button type="button" className={GOLD_BUTTON} disabled={sending || game.paused} onClick={place}>
            {amount ? `Bet ${formatPoints(amount)}` : "Don't bet"}
          </button>
          {error && <p role="alert" className="text-bt-wrong">{error}</p>}
        </>
      )}
      <div className="h-1.5 overflow-hidden rounded-full bg-bt-cream/15">
        <div className="h-full bg-bt-gold transition-[width] duration-200 ease-linear" style={{ width: `${(remainingMs(game, now) / total) * 100}%` }} />
      </div>
    </div>
  );
};
