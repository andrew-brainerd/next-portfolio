'use client';

import { useEffect, useState } from 'react';

import type { BRAIN_TRUST_HOST_FRAMES } from '@/constants/brainTrust';
import type { BrainTrustHostPose } from '@/types/brainTrust';

type HostFrame = (typeof BRAIN_TRUST_HOST_FRAMES)[number];

const between = (min: number, max: number) => min + Math.random() * (max - min);
const BLINK_MS = 140;

// Readings have no timing data, so the mouth flaps at speech-like intervals while audio plays.
export const useBrainTrustHostFrame = (pose: BrainTrustHostPose, speaking: boolean): HostFrame => {
  const [mouthOpen, setMouthOpen] = useState(false);
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (!speaking) return;
    let timer: ReturnType<typeof setTimeout>;
    const flap = () => {
      setMouthOpen(open => !open);
      timer = setTimeout(flap, between(80, 170));
    };
    timer = setTimeout(flap, 60);
    return () => clearTimeout(timer);
  }, [speaking]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(() => {
        setBlinking(true);
        timer = setTimeout(() => {
          setBlinking(false);
          schedule();
        }, BLINK_MS);
      }, between(2500, 6000));
    };
    schedule();
    return () => clearTimeout(timer);
  }, []);

  if (pose !== 'idle') return pose;
  if (speaking && mouthOpen) return 'talk';
  return blinking ? 'blink' : 'idle';
};
