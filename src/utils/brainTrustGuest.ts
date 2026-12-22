'use client';

import { signInAnonymously } from 'firebase/auth';

import { bakeCookie } from '@/api/authentication';
import { canCallBrainerdDirectly } from '@/utils/brainerdDirect';
import { firebaseAuth } from '@/utils/firebase';

export type BrainTrustSession = 'account' | 'guest' | 'none';

// Guests are Firebase anonymous users (spec TB-01a); brainerd-api treats their token like any other.
export const currentBrainTrustSession = async (): Promise<BrainTrustSession> => {
  await firebaseAuth.authStateReady();
  const user = firebaseAuth.currentUser;
  if (!canCallBrainerdDirectly()) {
    // The session cookie expires before the Firebase user does; bake a fresh one.
    if (!user) return 'none';
    await bakeCookie(await user.getIdToken()).catch(() => undefined);
  }
  return user?.isAnonymous ? 'guest' : 'account';
};

export const startGuestSession = async (): Promise<void> => {
  const credential = await signInAnonymously(firebaseAuth);
  await bakeCookie(await credential.user.getIdToken());
};
