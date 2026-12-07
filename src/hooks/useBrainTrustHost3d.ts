'use client';

import { useEffect, useSyncExternalStore } from 'react';

import { BRAIN_TRUST_HOST_3D_STORAGE_KEY } from '@/constants/brainTrust3d';

const urlFlag = () => new URLSearchParams(window.location.search).get('host3d');

const readEnabled = () => {
  const flag = urlFlag();
  if (flag === '1' || flag === '0') return flag === '1';
  try {
    return localStorage.getItem(BRAIN_TRUST_HOST_3D_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
};

const subscribe = () => () => {};

// Per-TV opt-in to the 3D host. `?host3d=1` turns it on and remembers it on this device; `?host3d=0` turns it off.
export const useBrainTrustHost3d = (): boolean => {
  const enabled = useSyncExternalStore(subscribe, readEnabled, () => false);
  useEffect(() => {
    const flag = urlFlag();
    try {
      if (flag === '1') localStorage.setItem(BRAIN_TRUST_HOST_3D_STORAGE_KEY, '1');
      if (flag === '0') localStorage.removeItem(BRAIN_TRUST_HOST_3D_STORAGE_KEY);
    } catch {
      // Storage blocked: the URL flag still works for this visit.
    }
  }, []);
  return enabled;
};
