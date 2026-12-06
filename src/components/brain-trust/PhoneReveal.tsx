'use client';

import { useState } from 'react';

import { rateBrainTrustQuestion } from '@/api/brainTrust';
import { formatPoints } from '@/utils/brainTrust';
import { answerLabel, givenLabel } from '@/utils/brainTrustFormats';
import type { BrainTrustGame, BrainTrustRating } from '@/types/brainTrust';

interface PhoneRevealProps {
  game: BrainTrustGame;
  userId: string;
  isPlayer: boolean;
  onChange: () => void;
}

const RATINGS: { value: BrainTrustRating; label: string }[] = [
  { value: 'up', label: '👍' },
  { value: 'down', label: '👎' },
  { value: 'wrong', label: 'Wrong answer?' }
];

export const PhoneReveal = ({ game, userId, isPlayer, onChange }: PhoneRevealProps) => {
  const q = game.question!;
  const answer = game.answers[userId];
  const [rated, setRated] = useState<BrainTrustRating | undefined>(game.myRating);
  const current = game.myRating ?? rated;

  const rate = async (rating: BrainTrustRating) => {
    if (current) return;
    setRated(rating);
    await rateBrainTrustQuestion(game.id, q.round, q.index, rating);
    onChange();
  };

  let headline = 'No answer';
  let tone = 'text-bt-mist';
  if (answer?.correct) {
    headline = `${q.format === 'closest_number' ? 'Closest!' : 'Correct!'} +${formatPoints(answer.points ?? 0)}`;
    tone = 'text-bt-right';
  } else if (answer?.points) {
    headline = `Partly right +${formatPoints(answer.points)}`;
    tone = 'text-bt-gold';
  } else if (answer) {
    headline = 'Not this time';
    tone = 'text-bt-wrong';
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
      {isPlayer && <p className={`font-oswald text-4xl font-bold ${tone}`}>{headline}</p>}
      <div>
        <p className="text-sm tracking-widest text-bt-mist uppercase">The answer</p>
        <p className="text-2xl font-semibold text-bt-gold">{answerLabel(q)}</p>
        {q.link && <p className="mt-1 text-bt-mist">The others: {q.link}</p>}
      </div>
      {isPlayer && givenLabel(q, answer) && (
        <div>
          <p className="text-sm tracking-widest text-bt-mist uppercase">You said</p>
          <p className="text-lg">{givenLabel(q, answer)}</p>
        </div>
      )}
      <p className="text-bt-mist">{q.explanation}</p>
      {isPlayer && (
        <div className="flex flex-col items-center gap-2">
          <p className="text-sm text-bt-mist">Rate this question</p>
          <div className="flex gap-2">
            {RATINGS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                disabled={!!current}
                onClick={() => rate(value)}
                className={`cursor-pointer rounded-full border-2 px-4 py-2 transition ${
                  current === value ? 'border-bt-gold bg-bt-gold text-bt-night' : 'border-bt-line/30 disabled:opacity-40'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
