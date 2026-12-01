'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { disconnectGmail } from '@/api/oishii';
import { Button, ButtonLink } from '@/components/oishii/OishiiUI';

export const gmailConnectUrl = () => `${process.env.NEXT_PUBLIC_BRAINERD_API_URL}/oishii/gmail/auth`;

interface GmailConnectCardProps {
  connected: boolean;
}

// Connect is a full-page navigation to brainerd-api's Gmail OAuth entry point (the server-side flow that stores a
// long-lived refresh token). Disconnect is a normal authenticated XHR.
export const GmailConnectCard = ({ connected }: GmailConnectCardProps) => {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const handleDisconnect = async () => {
    setBusy(true);
    try {
      await disconnectGmail();
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="flex items-center gap-2 text-sm text-fg">
        <span className={`h-2 w-2 rounded-full ${connected ? 'bg-success' : 'bg-subtle'}`} aria-hidden="true" />
        {connected ? 'Connected' : 'Not connected'}
      </p>
      {connected ? (
        <Button variant="secondary" onClick={handleDisconnect} disabled={busy}>
          {busy ? 'Disconnecting…' : 'Disconnect'}
        </Button>
      ) : (
        <ButtonLink href={gmailConnectUrl()}>Connect Gmail</ButtonLink>
      )}
    </div>
  );
};
