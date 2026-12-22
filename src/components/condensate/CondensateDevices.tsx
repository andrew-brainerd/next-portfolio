'use client';

import { useState } from 'react';

import { getCondensateDevices, revokeCondensateDevice } from '@/api/condensateDevices';
import type { CondensateDevice } from 'types/condensateDevice';
import { deviceTitle, lastUsedLabel } from 'utils/condensateDevices';

const REVOKE_ERROR = 'Couldn’t sign that device out. Try again in a moment.';

export const CondensateDevices = ({ initial }: { initial: CondensateDevice[] | null }) => {
  const [devices, setDevices] = useState(initial);
  const [error, setError] = useState(initial ? '' : 'Couldn’t load your devices. Try again in a moment.');
  const [revoking, setRevoking] = useState<string | null>(null);
  const [now] = useState(() => Date.now());

  const revoke = async (id: string) => {
    setRevoking(id);
    setError('');
    await revokeCondensateDevice(id).catch(() => undefined);
    const list = await getCondensateDevices();
    setDevices(list);
    if (!list || list.some(d => d.id === id)) setError(REVOKE_ERROR);
    setRevoking(null);
  };

  return (
    <>
      {devices?.length === 0 && <p className="text-sm text-subtle">No devices are signed in.</p>}
      {devices && devices.length > 0 && (
        <ul className="divide-y divide-line rounded-lg border border-line">
          {devices.map(device => (
            <li key={device.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm text-fg">{deviceTitle(device)}</p>
                <p className="text-xs text-subtle">{lastUsedLabel(device, now)}</p>
              </div>
              <button
                type="button"
                onClick={() => revoke(device.id)}
                disabled={revoking !== null}
                className="shrink-0 rounded-lg border border-line px-3 py-1.5 text-sm text-fg transition-colors hover:border-danger hover:text-danger disabled:opacity-50"
              >
                {revoking === device.id ? 'Signing out…' : 'Sign out'}
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
    </>
  );
};
