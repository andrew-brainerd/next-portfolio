'use client';

import { useState } from 'react';

import { answerNow } from '@/api/brainTrustClient';
import { CHOICE_BG, CHOICE_TEXT } from '@/components/brain-trust/choiceStyles';
import { BRAIN_TRUST_CHOICE_LABELS } from '@/constants/brainTrust';
import { remainingMs } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

interface PhoneAnswerProps {
  game: BrainTrustGame;
  userId: string;
  now: number;
  onChange: () => void;
}

export const PhoneAnswer = ({ game, userId, now, onChange }: PhoneAnswerProps) => {
  const q = game.question!;
  const [pending, setPending] = useState<{ key: string; choice: number }>();
  const [failed, setFailed] = useState<string>();
  const saved = game.answers[userId]?.choice;
  const picked = saved ?? (pending?.key === q.key ? pending.choice : undefined);
  const left = remainingMs(game, now);
  const trueFalse = q.format === 'true_false';
  const reading = game.status === 'reading';

  const answer = async (choice: number) => {
    if (picked !== undefined || game.paused || reading) return;
    navigator.vibrate?.(30);
    setPending({ key: q.key, choice });
    setFailed(undefined);
    const ok = await answerNow(game.id, q.round, q.index, choice);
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
      <div className={`grid flex-1 gap-3 ${trueFalse ? 'grid-cols-1' : 'grid-cols-1'}`}>
        {q.choices.map((choice, i) => {
          const chosen = picked === i;
          const faded = picked !== undefined && !chosen;
          return (
            <button
              key={choice}
              type="button"
              disabled={picked !== undefined || game.paused || reading}
              onClick={() => answer(i)}
              className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl px-4 text-left text-xl font-semibold transition active:scale-95 ${CHOICE_BG[i]} ${CHOICE_TEXT[i]} ${
                chosen ? 'ring-4 ring-bt-cream' : ''
              } ${faded ? 'opacity-30' : ''} ${reading ? 'opacity-60' : ''}`}
            >
              {!trueFalse && <span className="font-oswald text-2xl">{BRAIN_TRUST_CHOICE_LABELS[i]}</span>}
              <span>{choice}</span>
            </button>
          );
        })}
      </div>
      <p className="text-center text-bt-mist">
        {failed ??
          (picked !== undefined
            ? 'Locked in! Watch the TV.'
            : game.paused
              ? 'Paused'
              : reading
                ? 'Listen to the question…'
                : 'Tap your answer')}
      </p>
    </div>
  );
};
