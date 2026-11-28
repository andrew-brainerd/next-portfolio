'use client';

import { useEffect, useRef } from 'react';
import { getUserPreferences, putUserSiteTheme } from '@/api/userPreferences';
import { ACCENT_NAMES, DEFAULT_ACCENT } from '@/constants/accents';
import type { ThemePreferences } from '@/types/theme';
import { parseThemePreferences, planInitialThemeSync, sameThemePreferences } from '@/utils/theme';
import { useFirebaseUser } from 'hooks/useFirebaseUser';
import { useTheme } from 'hooks/useTheme';

const PUSH_DELAY_MS = 600;

// Keeps a signed-in user's mode + accent in their account (Firestore users/{uid}/userDetails/preferences.siteTheme)
export const useThemeSync = () => {
  const { user } = useFirebaseUser();
  const { mode, accent, hydrated, setPreferences } = useTheme();
  const syncedUid = useRef<string | null>(null);
  const lastSynced = useRef<ThemePreferences | null>(null);
  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!uid) {
      syncedUid.current = null;
      lastSynced.current = null;
      return;
    }
    if (!hydrated || syncedUid.current === uid) return;

    let cancelled = false;
    const { mode: localMode, accent: localAccent } = useTheme.getState();
    const local: ThemePreferences = { mode: localMode, accent: localAccent };

    getUserPreferences().then(response => {
      // A failed request leaves both sides alone; the next sign-in or page load tries again
      if (cancelled || response === undefined) return;
      const remote = response.siteTheme
        ? parseThemePreferences(response.siteTheme, ACCENT_NAMES, DEFAULT_ACCENT)
        : null;
      const { apply, push } = planInitialThemeSync(local, remote);
      if (apply) setPreferences(apply);
      if (push) putUserSiteTheme(push).catch(() => undefined);
      lastSynced.current = apply ?? push ?? local;
      syncedUid.current = uid;
    });

    return () => {
      cancelled = true;
    };
  }, [uid, hydrated, setPreferences]);

  useEffect(() => {
    if (!uid || syncedUid.current !== uid) return;
    const current: ThemePreferences = { mode, accent };
    if (lastSynced.current && sameThemePreferences(current, lastSynced.current)) return;

    const timer = setTimeout(() => {
      putUserSiteTheme(current)
        .then(() => {
          lastSynced.current = current;
        })
        .catch(() => undefined);
    }, PUSH_DELAY_MS);

    return () => clearTimeout(timer);
  }, [uid, mode, accent]);
};
