'use client';

import { useCallback, useEffect, useState } from 'react';

import { BATTLESHIT_STATS_KEY } from '@/constants/battleshit';
import { useLocalJson } from '@/hooks/useLocalJson';
import type { BattleshitStats } from '@/types/battleshit';
import { EMPTY_STATS, createGame, fire, recordResult, startGame } from '@/utils/battleshit';
import {
  playBattleshitEvents,
  setBattleshitMuted,
  startBattleshitAudio,
  stopBattleshitAudio
} from '@/utils/battleshitSound';

const MUTED_KEY = 'battleshit:muted';

// Each version of the game keeps its own stats.
export const useBattleshitGame = (statsKey = BATTLESHIT_STATS_KEY) => {
  const [game, setGame] = useState(() => createGame());
  const [stats = EMPTY_STATS, setStats] = useLocalJson<BattleshitStats>(statsKey);
  const [muted = false, setMuted] = useLocalJson<boolean>(MUTED_KEY);

  useEffect(() => setBattleshitMuted(muted), [muted]);
  useEffect(() => stopBattleshitAudio, []);

  const start = useCallback(() => {
    setGame(startGame());
    startBattleshitAudio();
  }, []);

  const fireAt = (cell: number) => {
    const { game: next, events } = fire(game, cell);
    if (events.length === 0) return;
    setGame(next);
    playBattleshitEvents(events);
    if (next.phase !== 'playing') setStats(recordResult(stats, next));
  };

  const toggleMuted = useCallback(() => setMuted(!muted), [muted, setMuted]);

  return { game, stats, muted, start, fireAt, toggleMuted };
};
