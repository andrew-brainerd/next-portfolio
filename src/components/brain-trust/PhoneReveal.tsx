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

const THUMB = 'M3.5 11h2.5v9.5H3.5zM9 11l4-7.5c1.8 0 2.8 1.3 2.5 3L15 9.5h4.2a2 2 0 0 1 2 2.4l-1.4 7a2 2 0 0 1-2 1.6H9z';

// `rated` replaces the caption once it's picked, as the buttons are only icons.
const RATINGS: { value: BrainTrustRating; label: string; rated: string; path: string; flip?: boolean }[] = [
  { value: 'up', label: 'Liked it', rated: 'You liked it', path: THUMB },
  { value: 'down', label: 'Not great', rated: 'Not a great one', path: THUMB, flip: true },
  { value: 'wrong', label: 'The answer is wrong', rated: 'Reported as wrong', path: 'M6 3.5v17M6 4.5h12.5l-3 4 3 4H6z' }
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
  const wager = answer?.wager ?? 0;
  if (q.theme?.id === 'all_in' && answer && !wager) {
    headline = answer.correct ? 'Correct, but no bet' : 'Wrong, but no bet';
    tone = answer.correct ? 'text-bt-right' : 'text-bt-mist';
  } else if (answer?.correct) {
    headline = `${q.format === 'closest_number' ? 'Closest!' : 'Correct!'} +${formatPoints(answer.points ?? 0)}`;
    tone = 'text-bt-right';
  } else if (answer?.points && answer.points > 0) {
    headline = `Partly right +${formatPoints(answer.points)}`;
    tone = 'text-bt-gold';
  } else if (answer?.points && answer.points < 0) {
    headline = `${wager ? 'Lost the bet' : 'Too many wrong'} −${formatPoints(-answer.points)}`;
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
      {isPlayer && results && !!answer?.streak && <p className="text-bt-gold">Includes a streak bonus of {formatPoints(answer.streak)}</p>}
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
          <p className={PHONE_LABEL}>{RATINGS.find(r => r.value === current)?.rated ?? 'Rate this question'}</p>
          <div className="flex justify-center gap-3">
            {RATINGS.map(({ value, label, path, flip }) => (
              <button
                key={value}
                type="button"
                aria-label={label}
                aria-pressed={current === value}
                disabled={!!current}
                onClick={() => rate(value)}
                className={`flex h-13 w-16 cursor-pointer items-center justify-center rounded-full border-2 transition active:scale-95 disabled:cursor-default ${
                  current === value ? 'border-bt-gold bg-bt-gold text-bt-night' : 'border-bt-line/40 bg-bt-night/60 text-bt-cream disabled:opacity-40'
                }`}
              >
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className={`size-7 ${flip ? '-scale-y-100' : ''}`}
                >
                  <path d={path} />
                </svg>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
