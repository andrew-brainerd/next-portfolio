'use client';

import { useState } from 'react';

import { rateBrainTrustQuestion } from '@/api/brainTrust';
import { PHONE_LABEL, PHONE_PANEL } from '@/components/brain-trust/phoneStyles';
import { formatPoints, resultsShown } from '@/utils/brainTrust';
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
  // The host gives the answer on the TV first; the phone shows it, the verdict and rating at the reveal (TK-01, TK-13).
  const results = resultsShown(game);
  const given = givenLabel(q, answer) ?? (answer?.choice !== undefined && answer.choice >= 0 ? q.choices[answer.choice] : undefined);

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
  } else if (answer?.points && answer.points > 0) {
    headline = `Partly right +${formatPoints(answer.points)}`;
    tone = 'text-bt-gold';
  } else if (answer?.points && answer.points < 0) {
    headline = `Too many wrong −${formatPoints(-answer.points)}`;
    tone = 'text-bt-wrong';
  } else if (answer) {
    headline = 'Not this time';
    tone = 'text-bt-wrong';
  }

  return (
    <div className="flex flex-1 animate-fade-in-up flex-col justify-center gap-3 text-center">
      {isPlayer && results && (
        <p className={`font-oswald text-[clamp(2rem,11vw,3.5rem)] leading-none font-bold drop-shadow-[0_0_18px_currentColor] ${tone}`}>{headline}</p>
      )}
      <div className={`flex flex-col gap-3 ${PHONE_PANEL}`}>
        {results ? (
          <div>
            <p className={PHONE_LABEL}>The answer</p>
            <p className="text-[clamp(1.25rem,6vw,1.75rem)] leading-tight font-semibold text-bt-cream">{answerLabel(q)}</p>
            {q.link && <p className="mt-1 text-bt-mist">The others: {q.link}</p>}
          </div>
        ) : (
          <p className="font-oswald text-[clamp(1.25rem,6vw,1.75rem)] leading-tight font-semibold text-bt-gold">Eyes on the TV…</p>
        )}
        {isPlayer && given && (
          <div>
            <p className={PHONE_LABEL}>You said</p>
            <p className="text-lg break-words">{given}</p>
          </div>
        )}
        {results && <p className="border-t border-bt-line/20 pt-3 text-left text-bt-mist">{q.explanation}</p>}
      </div>
      {isPlayer && results && (
        <div className="flex flex-col items-center gap-2">
          <p className={PHONE_LABEL}>Rate this question</p>
          <div className="flex flex-wrap justify-center gap-2">
            {RATINGS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                disabled={!!current}
                onClick={() => rate(value)}
                className={`min-h-11 cursor-pointer rounded-full border-2 px-4 font-oswald font-bold transition active:scale-95 ${
                  current === value ? 'border-bt-gold bg-bt-gold text-bt-night' : 'border-bt-line/40 bg-bt-night/60 text-bt-cream disabled:opacity-40'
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
