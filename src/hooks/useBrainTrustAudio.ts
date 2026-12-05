'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import type { BrainTrustGame } from '@/types/brainTrust';

// A 0-sample WAV. Playing it inside a click unlocks the element, so later readings can play without one.
const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
// Skip ahead only when the TV is noticeably behind, e.g. after a reload mid-reading.
const SEEK_THRESHOLD_S = 0.4;

const setSource = (el: HTMLAudioElement, url: string) => {
  if (el.dataset.src === url) return;
  el.src = url;
  el.dataset.src = url;
  el.load();
};

// Plays the host's reading of each question on the TV. Browsers block audio until the page is clicked, so
// any click on the page turns sound on, and `soundOn` tells the screen whether to show the prompt.
export const useBrainTrustAudio = (game: BrainTrustGame | undefined, serverNow: () => number) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const element = useCallback(() => {
    audioRef.current ??= new Audio();
    return audioRef.current;
  }, []);

  const enableSound = useCallback(() => {
    const el = element();
    if (el.dataset.src && !el.paused) {
      setSoundOn(true);
      return;
    }
    const resume = el.dataset.src;
    el.src = SILENT_WAV;
    el.dataset.src = '';
    el.play()
      .then(() => {
        setSoundOn(true);
        if (resume) setSource(el, resume);
      })
      .catch(() => setSoundOn(false));
  }, [element]);

  useEffect(() => {
    const el = element();
    // The silent unlock clip has no data-src, so it never counts as the host talking.
    const start = () => setSpeaking(!!el.dataset.src);
    const stop = () => setSpeaking(false);
    el.addEventListener('playing', start);
    el.addEventListener('pause', stop);
    el.addEventListener('ended', stop);
    el.addEventListener('emptied', stop);
    return () => {
      el.removeEventListener('playing', start);
      el.removeEventListener('pause', stop);
      el.removeEventListener('ended', stop);
      el.removeEventListener('emptied', stop);
    };
  }, [element]);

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
  const paused = game?.paused ?? false;
  const startedAt = game?.current?.phaseStartedAt;

  useEffect(() => {
    const el = element();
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
  }, [element, status, key, url, paused, startedAt, serverNow]);

  return { soundOn, enableSound, speaking };
};
