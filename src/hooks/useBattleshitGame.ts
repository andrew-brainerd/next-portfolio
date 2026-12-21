'use client';

import { useCallback, useEffect, useState } from 'react';

import { BATTLESHIT_STATS_KEY } from '@/constants/battleshit';
import { useLocalJson } from '@/hooks/useLocalJson';
import type { BattleshitStats, BattleshitVolumes, BattleshitVolumeType } from '@/types/battleshit';
import { EMPTY_STATS, createGame, fire, readVolumes, recordResult, startGame } from '@/utils/battleshit';
import {
  playBattleshitEvents,
  previewBattleshitVolume,
  setBattleshitMuted,
  setBattleshitVolumes,
  startBattleshitAudio,
  stopBattleshitAudio
} from '@/utils/battleshitSound';

const MUTED_KEY = 'battleshit:muted';
const VOLUMES_KEY = 'battleshit:volumes';

// Each version of the game keeps its own stats.
export const useBattleshitGame = (statsKey = BATTLESHIT_STATS_KEY) => {
  const [game, setGame] = useState(() => createGame());
  const [stats = EMPTY_STATS, setStats] = useLocalJson<BattleshitStats>(statsKey);
  const [muted = false, setMuted] = useLocalJson<boolean>(MUTED_KEY);
  const [storedVolumes, setStoredVolumes] = useLocalJson<Partial<BattleshitVolumes>>(VOLUMES_KEY);
  const { effects, voice, music } = readVolumes(storedVolumes);

  useEffect(() => setBattleshitMuted(muted), [muted]);
  useEffect(() => setBattleshitVolumes({ effects, voice, music }), [effects, voice, music]);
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

  const setVolume = (type: BattleshitVolumeType, percent: number) => {
    setStoredVolumes({ effects, voice, music, [type]: percent });
    previewBattleshitVolume(type);
  };

  return { game, stats, muted, volumes: { effects, voice, music }, start, fireAt, toggleMuted, setVolume };
};
