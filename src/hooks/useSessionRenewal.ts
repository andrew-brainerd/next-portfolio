'use client';

import { useEffect } from 'react';

import { bakeCookie } from '@/api/authentication';
import { sessionRenewalDue } from '@/utils/sessionRenewal';
import { useFirebaseUser } from 'hooks/useFirebaseUser';

const CHECK_MS = 5 * 60 * 1000;

// Keeps the session cookie fresh while a signed-in user has the site open
export const useSessionRenewal = () => {
  const { user } = useFirebaseUser();

  useEffect(() => {
    if (!user) return;
    let renewing = false;

    const renew = async () => {
      if (renewing || document.visibilityState !== 'visible' || !sessionRenewalDue()) return;
      renewing = true;
      try {
        await bakeCookie(await user.getIdToken());
      } catch (error) {
        console.error('Could not renew the session', error);
      } finally {
        renewing = false;
      }
    };

    renew();
    const timer = setInterval(renew, CHECK_MS);
    document.addEventListener('visibilitychange', renew);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', renew);
    };
  }, [user]);
};
