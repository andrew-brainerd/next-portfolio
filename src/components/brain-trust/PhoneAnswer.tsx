'use client';

import { useState } from 'react';

import { answerNow } from '@/api/brainTrustClient';
import { PhoneInput } from '@/components/brain-trust/PhoneInputs';
import { PHONE_PANEL, PROMPT_TEXT } from '@/components/brain-trust/phoneStyles';
import { remainingMs } from '@/utils/brainTrust';
import { isChoiceFormat } from '@/utils/brainTrustFormats';
import type { BrainTrustGame, BrainTrustResponse } from '@/types/brainTrust';

interface TimerRingProps {
  leftMs: number;
  totalMs: number;
  hidden: boolean;
}

const RING = 2 * Math.PI * 22;

const TimerRing = ({ leftMs, totalMs, hidden }: TimerRingProps) => {
  const urgent = leftMs <= 5000;
  const fraction = totalMs > 0 ? Math.min(1, leftMs / totalMs) : 0;
  return (
    <div className="relative size-14 shrink-0 short:size-12" role="timer" aria-label={hidden ? 'Waiting' : `${Math.ceil(leftMs / 1000)} seconds left`}>
      <svg viewBox="0 0 50 50" className="size-full -rotate-90">
        <circle cx="25" cy="25" r="22" fill="none" strokeWidth="5" className="stroke-bt-night/70" />
        {!hidden && (
          <circle
            cx="25"
            cy="25"
            r="22"
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={RING}
            strokeDashoffset={RING * (1 - fraction)}
            className={`transition-[stroke-dashoffset] duration-200 ease-linear ${urgent ? 'stroke-bt-coral' : 'stroke-bt-gold'}`}
          />
        )}
      </svg>
      <span
        className={`absolute inset-0 flex items-center justify-center font-oswald text-2xl font-bold tabular-nums short:text-xl ${urgent ? 'text-bt-coral' : 'text-bt-cream'}`}
      >
        {hidden ? '' : Math.ceil(leftMs / 1000)}
      </span>
    </div>
  );
};

interface PhoneAnswerProps {
  game: BrainTrustGame;
  userId: string;
  now: number;
  onChange: () => void;
}

export const PhoneAnswer = ({ game, userId, now, onChange }: PhoneAnswerProps) => {
  const q = game.question!;
  const [pending, setPending] = useState<{ key: string; response: BrainTrustResponse }>();
  const [failed, setFailed] = useState<string>();
  const saved = game.answers[userId];
  const given: BrainTrustResponse | undefined = saved ?? (pending?.key === q.key ? pending.response : undefined);
  const left = remainingMs(game, now);
  const reading = game.status === 'reading';

  const submit = async (response: BrainTrustResponse) => {
    if (given || game.paused || reading) return;
    navigator.vibrate?.(30);
    setPending({ key: q.key, response });
    setFailed(undefined);
    const ok = await answerNow(game.id, q.round, q.index, response);
    if (!ok) {
      setPending(undefined);
      setFailed('Too late, answers are closed.');
    }
    onChange();
  };

  const status =
    failed ??
    (given
      ? 'Locked in! Watch the TV.'
      : game.paused
        ? 'Paused'
        : reading
          ? 'Listen to the question…'
          : q.format === 'odd_one_out'
            ? 'Tap the one that doesn’t belong'
            : isChoiceFormat(q.format)
              ? 'Tap your answer'
              : '');

  return (
    // Landscape puts the question beside the answers, since a phone on its side has little height.
    <div className="flex flex-1 flex-col gap-4 short:gap-2 landscape:grid landscape:grid-cols-[2fr_3fr] landscape:items-stretch">
      <div className="contents landscape:flex landscape:flex-col landscape:gap-2">
        <div className={`flex items-start justify-between gap-3 ${PHONE_PANEL}`}>
          <p className={PROMPT_TEXT}>{q.prompt}</p>
          <TimerRing leftMs={left} totalMs={game.settings.timerSec * 1000} hidden={reading} />
        </div>
        {status && (
          <p className="order-last text-center font-oswald text-lg text-bt-mist short:text-base landscape:order-none" aria-live="polite">
            {status}
          </p>
        )}
      </div>
      {/* Keyed by question so a half-made pick never carries over. */}
      <PhoneInput key={q.key} q={q} given={given} locked={!!given || game.paused || reading} dim={reading} onSubmit={submit} />
    </div>
  );
};
