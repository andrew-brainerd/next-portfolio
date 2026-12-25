'use client';

import { Button } from '@/components/Button';

import { gradeBuzzedRingIn, setBuzzedScreen } from '@/api/buzzed';
import { buzzNow } from '@/api/buzzedClient';
import { useActiveBuzzedGame } from '@/hooks/useActiveBuzzedGame';
import { answerSecondsLeft, isOnRoster, isPaused, pendingGrade } from '@/utils/buzzed';
import { BuzzerButton } from '@/components/buzzed/BuzzerButton';
import { GradePrompt } from '@/components/buzzed/GradePrompt';
import { HostVideo } from '@/components/buzzed/HostVideo';
import { GameMenu } from '@/components/buzzed/GameMenu';
import { PausedPanel } from '@/components/buzzed/PausedPanel';
import { RingInQueue } from '@/components/buzzed/RingInQueue';
import { Scoreboard } from '@/components/buzzed/Scoreboard';
import { SpectatorPanel } from '@/components/buzzed/SpectatorPanel';
import type { BuzzedGame, BuzzedGrade } from '@/types/buzzed';

interface GameActiveProps {
  initialGame: BuzzedGame;
  currentUserId: string;
}

export const GameActive = ({ initialGame, currentUserId }: GameActiveProps) => {
  const {
    game,
    setGame,
    now,
    exactNow,
    pending,
    setPending,
    error,
    setError,
    run,
    onPlaybackChange,
    onEndGame,
    onPause,
    onResume,
    onAdvance
  } = useActiveBuzzedGame(initialGame);

  const isHost = game.ownerUserId === currentUserId;
  const playing = isOnRoster(game, currentUserId);
  const question = game.currentQuestion;

  const onBuzz = async () => {
    if (!question) return;
    const tappedAt = exactNow();
    setPending(true);
    setError(null);
    try {
      const { game: fresh } = await buzzNow(game.id, question.index, tappedAt);
      setGame(fresh);
    } catch {
      setError('That didn’t go through. Try again.');
    } finally {
      setPending(false);
    }
  };

  const onGrade = (questionIndex: number, grade: BuzzedGrade) =>
    run(() => gradeBuzzedRingIn(game.id, questionIndex, grade));

  const secondsLeft = answerSecondsLeft(game, now);
  const answering = question?.state === 'answering';
  const paused = isPaused(game);
  const toGrade = pendingGrade(game, currentUserId);
  const showVideo = game.target === 'host' && isHost && !game.tv;

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="min-w-0 truncate font-oswald text-3xl text-fg sm:text-4xl">{game.name}</h1>
        <GameMenu game={game} currentUserId={currentUserId} onChange={setGame} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="flex min-w-0 flex-col items-center gap-4">
          {/* Kept mounted through a pause — unmounting would lose the playhead. */}
          {showVideo && <HostVideo game={game} now={now} onPlaybackChange={onPlaybackChange} />}

          {isHost && game.target === 'host' && game.tv && (
            <p className="text-center text-sm text-muted">
              The video is on the TV.{' '}
              <button
                type="button"
                disabled={pending}
                onClick={() => run(() => setBuzzedScreen(game.id, false))}
                className="cursor-pointer text-link underline hover:opacity-80"
              >
                Play it here instead
              </button>
            </p>
          )}

          {paused && <PausedPanel isHost={isHost} pending={pending} onResume={onResume} />}

          {!paused && answering && (
            <div className="w-full min-w-0 rounded-lg border border-accent/60 bg-accent-soft px-3 py-3 text-center">
              <p className="text-3xl font-bold tabular-nums text-fg">{secondsLeft}</p>
              <p className="text-sm text-muted">Answer now — anyone else can still ring in</p>

              {isHost && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-2"
                  disabled={pending}
                  onClick={onAdvance}
                >
                  Resume now
                </Button>
              )}
            </div>
          )}

          {!paused && question && question.ringIns.length > 0 && (
            <RingInQueue game={game} question={question} currentUserId={currentUserId} />
          )}

          {!paused &&
            (playing ? (
              <BuzzerButton
                game={game}
                currentUserId={currentUserId}
                now={now}
                pending={pending}
                onBuzz={onBuzz}
              />
            ) : (
              <SpectatorPanel game={game} now={now} isHost={isHost} />
            ))}

          {!paused && toGrade && (
            <GradePrompt question={toGrade} pending={pending} onGrade={onGrade} />
          )}

          {error && <p className="text-sm text-danger">{error}</p>}

          {isHost && !paused && (
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={pending} onClick={onPause}>
                Pause game
              </Button>
              <Button
                variant="danger"
                size="sm"
                disabled={pending}
                onClick={onEndGame}
              >
                End game
              </Button>
            </div>
          )}
        </div>

        <Scoreboard game={game} currentUserId={currentUserId} />
      </div>
    </>
  );
};
