'use client';

import { useSyncExternalStore } from 'react';

let supported: boolean | null = null;

const subscribe = () => () => {};

const getSnapshot = () => {
  if (supported === null) {
    try {
      supported = !!document.createElement('canvas').getContext('webgl2');
    } catch {
      supported = false;
    }
  }
  return supported;
};

const getServerSnapshot = () => true;

export const useWebgl2 = (): boolean => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
