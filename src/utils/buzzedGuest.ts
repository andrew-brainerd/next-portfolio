'use client';

import { currentBrainTrustSession } from '@/utils/brainTrustGuest';

const GUEST_NAME_KEY = 'buzzedGuestName';

export const savedGuestName = (): string => {
  try {
    return localStorage.getItem(GUEST_NAME_KEY) ?? '';
  } catch {
    return '';
  }
};

export const saveGuestName = (name: string) => {
  try {
    localStorage.setItem(GUEST_NAME_KEY, name);
  } catch {
    // Storage is blocked: the name is typed again next time
  }
};

export const isGuestSession = async (): Promise<boolean> => (await currentBrainTrustSession()) === 'guest';

// The name to join under: a guest's saved one, or undefined for an account, which has its own.
export const guestDisplayName = async (): Promise<string | undefined> =>
  (await isGuestSession()) ? savedGuestName() || 'Guest' : undefined;
