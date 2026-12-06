'use client';

import { useState } from 'react';

import { answerNow } from '@/api/brainTrustClient';
import { PhoneInput } from '@/components/brain-trust/PhoneInputs';
import { remainingMs } from '@/utils/brainTrust';
import { isChoiceFormat } from '@/utils/brainTrustFormats';
import type { BrainTrustGame, BrainTrustResponse } from '@/types/brainTrust';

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

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-lg leading-snug font-semibold">{q.prompt}</p>
        <p className={`w-[2ch] shrink-0 text-center font-oswald text-4xl font-bold tabular-nums ${left <= 5000 ? 'text-bt-coral' : 'text-bt-gold'}`}>
          {reading ? '' : Math.ceil(left / 1000)}
        </p>
      </div>
      {/* Keyed by question so a half-made pick never carries over. */}
      <PhoneInput key={q.key} q={q} given={given} locked={!!given || game.paused || reading} dim={reading} onSubmit={submit} />
      <p className="text-center text-bt-mist">
        {failed ??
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
                    : '')}
      </p>
    </div>
  );
};
