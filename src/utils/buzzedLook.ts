'use client';

import { BUZZED_LOOK_KEY } from '@/constants/buzzed';
import type { BuzzedLook } from '@/types/buzzed';

export const savedLook = (): BuzzedLook => {
  try {
    const { avatar, color } = JSON.parse(localStorage.getItem(BUZZED_LOOK_KEY) ?? '{}') as BuzzedLook;
    return { avatar, color };
  } catch {
    return {};
  }
};

export const saveLook = (look: BuzzedLook) => {
  try {
    localStorage.setItem(BUZZED_LOOK_KEY, JSON.stringify({ ...savedLook(), ...look }));
  } catch {
    // Storage is blocked: the server hands out a free look next time
  }
};
