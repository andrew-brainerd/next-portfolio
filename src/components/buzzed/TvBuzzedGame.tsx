'use client';

import { setBuzzedScreen } from '@/api/buzzed';
import { HostVideo } from '@/components/buzzed/HostVideo';
import { PlayerBadge } from '@/components/buzzed/PlayerBadge';
import { TV_BUTTON, TV_BUTTON_PRIMARY } from '@/components/buzzed/tvStyles';
import { useActiveBuzzedGame } from '@/hooks/useActiveBuzzedGame';
import { answerSecondsLeft, computeStandings, isPaused } from '@/utils/buzzed';
import type { BuzzedGame, BuzzedQuestion } from '@/types/buzzed';

interface TvBuzzedGameProps {
  initialGame: BuzzedGame;
}

const RingIns = ({ game, question }: { game: BuzzedGame; question: BuzzedQuestion }) => (
  <ol className="flex min-w-0 flex-1 items-center gap-[1cqw] overflow-hidden">
    {question.ringIns.map((ringIn, i) => {
      const player = game.players.find(p => p.userId === ringIn.userId);
      const first = i === 0;
      return (
        <li
          key={ringIn.userId}
          className={`flex min-w-0 animate-celebrate-pop items-center gap-[0.8cqw] rounded-full border p-[0.4cqw] pr-[1.4cqw] ${
            first ? 'border-accent bg-accent-soft text-[2.6cqw] font-bold' : 'border-line bg-surface text-[1.6cqw]'
          }`}
        >
          <PlayerBadge player={player} className={first ? 'w-[6cqw]' : 'w-[3.6cqw]'} />
          <span className="truncate">{player?.displayName ?? 'Player'}</span>
          {ringIn.grade === 'correct' && <span className="text-success">+{ringIn.points ?? 0}</span>}
          {ringIn.grade === 'missed' && <span className="text-danger">✗</span>}
        </li>
      );
    })}
  </ol>
);

export const TvBuzzedGame = ({ initialGame }: TvBuzzedGameProps) => {
  const { game, now, pending, error, run, onPlaybackChange, onEndGame, onPause, onResume, onAdvance } =
    useActiveBuzzedGame(initialGame);

  const question = game.currentQuestion;
  const paused = isPaused(game);
  const answering = !paused && question?.state === 'answering';
  const last = game.history.at(-1);
  const waiting = last?.ringIns.some(r => r.grade === undefined);
  const standings = computeStandings(game);
  const rangIn = new Set(question?.ringIns.map(r => r.userId) ?? []);
  const crowded = standings.length > 8;

  return (
    <div className="flex h-full gap-[1.2cqw] p-[1.2cqw]">
      <div className="flex w-[75cqw] shrink-0 flex-col gap-[1cqw]">
        {game.tv ? (
          <HostVideo game={game} now={now} onPlaybackChange={onPlaybackChange} />
        ) : (
          <div className="flex aspect-video w-full flex-col items-center justify-center gap-[1.5cqw] rounded-lg border border-line bg-surface">
            <p className="text-[2.2cqw]">The video is playing on another screen</p>
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => setBuzzedScreen(game.id, true))}
              className={TV_BUTTON_PRIMARY}
            >
              Play it here instead
            </button>
          </div>
        )}

        <div className="flex min-h-0 flex-1 items-center gap-[1.4cqw]">
          {paused ? (
            <p className="flex-1 text-[2.6cqw] font-semibold">Paused</p>
          ) : answering && question ? (
            <>
              <p className="w-[6cqw] shrink-0 text-center text-[5cqw] leading-none font-bold tabular-nums">
                {answerSecondsLeft(game, now)}
              </p>
              <RingIns game={game} question={question} />
            </>
          ) : last && waiting ? (
            <>
              <p className="shrink-0 text-[1.6cqw] text-muted">Did you get it?</p>
              <RingIns game={game} question={last} />
            </>
          ) : (
            <p className="flex-1 text-[2cqw] text-muted">Buzzers are live</p>
          )}

          <div className="flex shrink-0 gap-[0.8cqw]">
            {answering && (
              <button type="button" disabled={pending} onClick={onAdvance} className={TV_BUTTON_PRIMARY}>
                Resume now
              </button>
            )}
            <button
              type="button"
              disabled={pending}
              onClick={paused ? onResume : onPause}
              className={paused ? TV_BUTTON_PRIMARY : TV_BUTTON}
            >
              {paused ? 'Resume' : 'Pause'}
            </button>
            {!answering && (
              <button type="button" disabled={pending} onClick={onEndGame} className={TV_BUTTON}>
                End game
              </button>
            )}
          </div>
        </div>
        {error && <p className="text-[1.2cqw] text-danger">{error}</p>}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-[1cqw]">
        <ul className="flex min-h-0 flex-1 flex-col gap-[0.5cqw] overflow-hidden">
          {standings.map(row => (
            <li
              key={row.userId}
              className={`flex min-w-0 items-center gap-[0.7cqw] rounded-[0.8cqw] border transition-colors ${
                crowded ? 'px-[0.6cqw] py-[0.2cqw] text-[1.2cqw]' : 'px-[0.8cqw] py-[0.5cqw] text-[1.5cqw]'
              } ${rangIn.has(row.userId) ? 'border-accent bg-accent-soft' : 'border-line bg-surface'}`}
            >
              <PlayerBadge player={row} className={crowded ? 'w-[2.6cqw]' : 'w-[3.6cqw]'} />
              <span className="min-w-0 flex-1 truncate">{row.displayName}</span>
              <span className="font-bold tabular-nums">{row.score}</span>
            </li>
          ))}
        </ul>
        <p className="text-center text-[1.2cqw] text-muted">
          Join with <span className="font-mono text-[1.8cqw] font-bold text-fg">{game.joinCode}</span>
        </p>
      </div>
    </div>
  );
};
