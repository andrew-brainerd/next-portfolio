'use client';

import { useSessionRenewal } from 'hooks/useSessionRenewal';
import { useThemeSync } from 'hooks/useThemeSync';

// Everything that needs Firebase on every page, loaded only for signed-in visitors
export const SignedInSync = () => {
  useThemeSync();
  useSessionRenewal();
  return null;
};
