'use client';

import { answerSecondsLeft } from '@/utils/buzzed';
import type { BuzzedGame } from '@/types/buzzed';

interface SpectatorPanelProps {
  game: BuzzedGame;
  now: number;
  isHost: boolean;
}

export const SpectatorPanel = ({ game, now, isHost }: SpectatorPanelProps) => {
  const question = game.currentQuestion;
  const secondsLeft = answerSecondsLeft(game, now);
  const answering = question?.state === 'answering';

  const status = answering ? 'Answering…' : 'Buzzers are live';

  return (
    <div className="flex w-full min-w-0 max-w-sm flex-col items-center gap-4 rounded-lg border border-line bg-surface p-8 text-center">
      <div className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-line text-4xl font-bold text-subtle">
        {answering ? secondsLeft : '···'}
      </div>

      <div>
        <p className="text-lg font-semibold text-fg">{status}</p>
        <p className="text-sm text-subtle">
          {isHost ? 'You’re running the game' : 'You’re sitting out'} — {game.players.length} playing
        </p>
      </div>
    </div>
  );
};
