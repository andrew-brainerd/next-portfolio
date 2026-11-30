'use client';

import { useSyncExternalStore } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { firebaseAuth } from '@/utils/firebase';

interface FirebaseUserState {
  user: User | null;
  ready: boolean;
}

// Hydration must match the server, which never has a user
const SERVER_SNAPSHOT: FirebaseUserState = { user: null, ready: false };

let snapshot: FirebaseUserState = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

if (typeof window !== 'undefined') {
  onAuthStateChanged(firebaseAuth, user => {
    snapshot = { user, ready: true };
    listeners.forEach(listener => listener());
  });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useFirebaseUser = (): FirebaseUserState =>
  useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => SERVER_SNAPSHOT
  );
