'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { AuthMessage, PrimaryButton } from '@/components/auth/AuthButtons';
import { acceptGroupInvite } from '@/api/keiken';
import { KEIKEN_ROUTE } from '@/constants/routes';

interface AcceptInviteButtonProps {
  token: string;
}

export const AcceptInviteButton = ({ token }: AcceptInviteButtonProps) => {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const accept = async () => {
    setBusy(true);
    const result = await acceptGroupInvite(token);
    if (result.ok) {
      router.push(`${KEIKEN_ROUTE}/${result.data.groupId}`);
    } else {
      setError(result.message);
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <PrimaryButton type="button" onClick={accept} disabled={busy}>
        {busy ? 'Joining…' : 'Accept invite'}
      </PrimaryButton>
      <AuthMessage message={error} isError />
    </div>
  );
};
