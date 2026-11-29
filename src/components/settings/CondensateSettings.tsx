'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import { getCondensateProfile } from '@/api/condensateAccount';
import { getCondensateDevices } from '@/api/condensateDevices';
import { CondensateDevices } from '@/components/condensate/CondensateDevices';
import { GAME_NIGHTS_ROUTE, LINK_ROUTE } from '@/constants/routes';
import { useFirebaseUser } from 'hooks/useFirebaseUser';
import type { CondensateProfile } from 'types/condensateAccount';
import type { CondensateDevice } from 'types/condensateDevice';

const FEATURE_LABELS: Record<string, string> = { lighting: 'Game lighting' };

interface CondensateData {
  profile: CondensateProfile;
  devices: CondensateDevice[] | null;
}

// Condensate account and signed-in devices (condensate spec AC-24.7, AC-24.13). Hidden without a Steam account.
export const CondensateSettings = () => {
  const { user, ready } = useFirebaseUser();
  const [data, setData] = useState<CondensateData | null>(null);

  useEffect(() => {
    if (!ready || !user) return;
    let cancelled = false;
    getCondensateProfile().then(async profile => {
      if (!profile || cancelled) return;
      const devices = await getCondensateDevices();
      if (!cancelled) setData({ profile, devices });
    });
    return () => {
      cancelled = true;
    };
  }, [ready, user]);

  if (!data) return null;
  const { account, name, avatarUrl } = data.profile;

  return (
    <section className="mb-10">
      <h2 className="mb-2 text-xl font-semibold text-fg">Condensate</h2>
      <p className="mb-4 text-sm text-muted">
        The Steam account Condensate uses. Your polls are in{' '}
        <Link href={GAME_NIGHTS_ROUTE} className="underline hover:text-fg">
          Game nights
        </Link>
        .
      </p>
      <div className="mb-6 flex items-center gap-4 rounded-lg border border-line px-4 py-3">
        {avatarUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt="" width={48} height={48} className="h-12 w-12 rounded-md" />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-fg">{name ?? 'Steam account'}</p>
          <p className="font-mono text-xs text-subtle">{account.steamId}</p>
        </div>
        {account.features.length > 0 && (
          <ul className="flex flex-wrap justify-end gap-2" aria-label="Features">
            {account.features.map(feature => (
              <li
                key={feature}
                className="rounded-full border border-accent/40 bg-accent-soft px-2.5 py-0.5 text-xs text-link"
              >
                {FEATURE_LABELS[feature] ?? feature}
              </li>
            ))}
          </ul>
        )}
      </div>

      <h3 className="mb-1 font-medium text-fg">Devices</h3>
      <p className="mb-3 text-sm text-muted">
        Computers and Steam Decks signed in to Condensate. A device you sign out has to sign in again.
      </p>
      <CondensateDevices initial={data.devices} />
      <p className="mt-3 text-sm text-subtle">
        <Link href={LINK_ROUTE} className="underline hover:text-fg">
          Link a new device
        </Link>
      </p>
    </section>
  );
};
