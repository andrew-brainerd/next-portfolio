'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import type { BrainTrustGame } from '@/types/brainTrust';

// A 0-sample WAV. Playing it inside a click unlocks the element, so later readings can play without one.
const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
// Skip ahead only when the TV is noticeably behind, e.g. after a reload mid-reading.
const SEEK_THRESHOLD_S = 0.4;
// A host line already playing when the TV loaded is skipped once it's this far in, rather than started late.
const STALE_LINE_MS = 3000;

const setSource = (el: HTMLAudioElement, url: string) => {
  if (el.dataset.src === url) return;
  el.src = url;
  el.dataset.src = url;
  el.load();
};

const unlock = (el: HTMLAudioElement) => {
  const resume = el.dataset.src;
  el.src = SILENT_WAV;
  el.dataset.src = '';
  return el.play().then(() => {
    if (resume) setSource(el, resume);
  });
};

// Tracks whether an element is playing real audio. The silent unlock clip has no data-src, so it never counts.
const usePlaying = (element: () => HTMLAudioElement) => {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const el = element();
    const start = () => setPlaying(!!el.dataset.src);
    const stop = () => setPlaying(false);
    const events = ['pause', 'ended', 'emptied'] as const;
    el.addEventListener('playing', start);
    events.forEach(e => el.addEventListener(e, stop));
    return () => {
      el.removeEventListener('playing', start);
      events.forEach(e => el.removeEventListener(e, stop));
    };
  }, [element]);
  return playing;
};

// Plays the host on the TV: the reading of each question, and the host's spoken lines (intros, reactions,
// scores) on a second element so the two never cut each other off. Browsers block audio until the page is
// clicked, so any click on the page turns sound on, and `soundOn` tells the screen whether to show the prompt.
export const useBrainTrustAudio = (game: BrainTrustGame | undefined, serverNow: () => number) => {
  const readingRef = useRef<HTMLAudioElement | null>(null);
  const lineRef = useRef<HTMLAudioElement | null>(null);
  const playedLineRef = useRef<string | undefined>(undefined);
  const firstLineRef = useRef<string | null | undefined>(undefined);
  const [soundOn, setSoundOn] = useState(false);

  const reading = useCallback(() => {
    readingRef.current ??= new Audio();
    return readingRef.current;
  }, []);
  const lineEl = useCallback(() => {
    lineRef.current ??= new Audio();
    return lineRef.current;
  }, []);

  // Leaving the page stops the host mid-sentence.
  useEffect(
    () => () => {
      readingRef.current?.pause();
      lineRef.current?.pause();
    },
    []
  );

  const readingPlaying = usePlaying(reading);
  const linePlaying = usePlaying(lineEl);

  const enableSound = useCallback(() => {
    const el = reading();
    if (el.dataset.src && !el.paused) {
      setSoundOn(true);
      return;
    }
    Promise.all([unlock(el), unlock(lineEl())])
      .then(() => setSoundOn(true))
      .catch(() => setSoundOn(false));
  }, [reading, lineEl]);

  useEffect(() => {
    if (soundOn) return;
    window.addEventListener('pointerdown', enableSound);
    window.addEventListener('keydown', enableSound);
    return () => {
      window.removeEventListener('pointerdown', enableSound);
      window.removeEventListener('keydown', enableSound);
    };
  }, [soundOn, enableSound]);

  const status = game?.status;
  const key = game?.question?.key;
  const url = game?.question?.audioUrl;
  const lineUrl = game?.hostAudioUrl;
  const paused = game?.paused ?? false;
  const startedAt = game?.current?.phaseStartedAt;
  const loaded = !!game;

  useEffect(() => {
    const el = reading();
    if (status === 'intro' && url) {
      setSource(el, url);
      return;
    }
    // A reading that runs a little past its phase finishes instead of being cut off mid-word.
    if (status === 'question') return;
    if (status !== 'reading' || !url || startedAt === undefined) {
      el.pause();
      return;
    }
    setSource(el, url);
    if (paused) {
      el.pause();
      return;
    }
    const offset = (serverNow() - startedAt) / 1000;
    if (Math.abs(el.currentTime - offset) > SEEK_THRESHOLD_S) el.currentTime = Math.max(0, offset);
    el.play()
      .then(() => setSoundOn(true))
      .catch(() => setSoundOn(false));
  }, [reading, status, key, url, paused, startedAt, serverNow]);

  useEffect(() => {
    if (!loaded) return;
    const el = lineEl();
    if (firstLineRef.current === undefined) firstLineRef.current = lineUrl ?? null;
    // The question reading takes over from any lead-in still going.
    if (status === 'reading' || paused) {
      el.pause();
      return;
    }
    if (!lineUrl) return;
    if (playedLineRef.current === lineUrl) {
      if (el.paused && !el.ended && el.dataset.src === lineUrl) void el.play().catch(() => undefined);
      return;
    }
    playedLineRef.current = lineUrl;
    const late = startedAt !== undefined && serverNow() - startedAt > STALE_LINE_MS;
    if (lineUrl === firstLineRef.current && late) return;
    setSource(el, lineUrl);
    el.currentTime = 0;
    el.play()
      .then(() => setSoundOn(true))
      .catch(() => setSoundOn(false));
  }, [lineEl, loaded, status, lineUrl, paused, startedAt, serverNow]);

  return { soundOn, enableSound, speaking: readingPlaying || linePlaying };
};
