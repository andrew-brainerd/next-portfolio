'use client';

import { useEffect, useRef } from 'react';

import { BRAIN_TRUST_MUSIC_LEVELS, BRAIN_TRUST_SFX_LEVELS } from '@/constants/brainTrust';
import { brainTrustCues, brainTrustMusic } from '@/utils/brainTrust';
import { BrainTrustSoundEngine } from '@/utils/brainTrustSoundEngine';
import type { BrainTrustGame, BrainTrustMusic, BrainTrustSfx } from '@/types/brainTrust';

// Effects and music on the TV, driven by how the game changes. The music ducks while the host talks.
export const useBrainTrustSound = (game: BrainTrustGame | undefined, speaking: boolean) => {
  const engineRef = useRef<BrainTrustSoundEngine | null>(null);
  const prevRef = useRef<BrainTrustGame | undefined>(undefined);

  useEffect(() => {
    const engine = new BrainTrustSoundEngine();
    engineRef.current = engine;
    engine.preload(
      Object.keys(BRAIN_TRUST_SFX_LEVELS) as BrainTrustSfx[],
      Object.keys(BRAIN_TRUST_MUSIC_LEVELS) as BrainTrustMusic[]
    );
    const unlock = () => engine.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      engine.close();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!game) return;
    const cues = brainTrustCues(prevRef.current, game);
    prevRef.current = game;
    cues.forEach(cue => void engineRef.current?.playSfx(cue.sfx, cue.delayMs));
  }, [game]);

  const music = game ? brainTrustMusic(game) : null;
  const gameId = game?.id ?? '';
  useEffect(() => engineRef.current?.setMusic(music, gameId), [music, gameId]);
  useEffect(() => engineRef.current?.duck(speaking), [speaking]);
};
