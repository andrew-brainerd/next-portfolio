'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import { completeBuzzedGame, pauseBuzzedGame, resumeBuzzedGame, setBuzzedPlayback } from '@/api/buzzed';
import { advanceNow } from '@/api/buzzedClient';
import { BUZZED_GRADED, BUZZED_RANG_IN, BUZZED_WINDOW_CLOSED } from '@/constants/buzzed';
import { buzzedResultsRoute } from '@/constants/routes';
import { useBuzzedGameSync } from '@/hooks/useBuzzedGameSync';
import { useServerClock } from '@/hooks/useServerClock';
import { useWakeLock } from '@/hooks/useWakeLock';
import { applyGraded, applyRangIn, applyWindowClosed, canSendAdvance, needsAdvance } from '@/utils/buzzed';
import type { BuzzedGame, GradedPayload, RangInPayload, WindowClosedPayload } from '@/types/buzzed';

// A running game kept up to date, with the host's controls: what the play page and the TV page share.
export const useActiveBuzzedGame = (initialGame: BuzzedGame) => {
  const router = useRouter();
  const { now, exactNow } = useServerClock();
  const [game, setGame] = useState(initialGame);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useWakeLock(game.status === 'active');

  const { refetch } = useBuzzedGameSync(
    initialGame.id,
    fresh => {
      if (fresh.status === 'completed') {
        router.replace(buzzedResultsRoute(fresh.id));
        return;
      }
      if (fresh.status !== 'active') {
        router.refresh();
        return;
      }
      setGame(fresh);
    },
    (event, payload) => {
      if (event === BUZZED_RANG_IN) {
        setGame(g => applyRangIn(g, payload as RangInPayload));
      } else if (event === BUZZED_WINDOW_CLOSED) {
        setGame(g => applyWindowClosed(g, payload as WindowClosedPayload));
      } else if (event === BUZZED_GRADED) {
        setGame(g => applyGraded(g, payload as GradedPayload));
      }
    }
  );

  // /advance is idempotent, so racing clients are harmless. The ref spaces out the retries, since the
  // clock re-renders every 200ms.
  const lastAdvanceRef = useRef<{ index: number; at: number } | null>(null);
  useEffect(() => {
    if (!needsAdvance(game, now)) return;

    const index = game.currentQuestion?.index ?? -1;
    if (!canSendAdvance(lastAdvanceRef.current, index, now)) return;
    lastAdvanceRef.current = { index, at: now };

    void advanceNow(game.id, true)
      .then(refetch)
      .catch(() => undefined);
  }, [game, now, refetch]);

  const onPlaybackChange = useCallback(
    (isPlaying: boolean, positionSec: number) => {
      void setBuzzedPlayback(game.id, isPlaying, positionSec);
    },
    [game.id]
  );

  const run = async (action: () => Promise<BuzzedGame | void>) => {
    setPending(true);
    setError(null);
    try {
      const fresh = await action();
      if (fresh) setGame(fresh);
    } catch {
      setError('That didn’t go through. Try again.');
    } finally {
      setPending(false);
    }
  };

  // Pause before completing: unmounting the player doesn't stop a Roku, so the TV would keep playing.
  const onEndGame = () =>
    run(async () => {
      await setBuzzedPlayback(game.id, false, game.playback.positionSec);
      return completeBuzzedGame(game.id);
    });

  const onPause = () => run(() => pauseBuzzedGame(game.id));
  const onResume = () => run(() => resumeBuzzedGame(game.id));

  const onAdvance = () => run(() => advanceNow(game.id, false));

  return {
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
  };
};
