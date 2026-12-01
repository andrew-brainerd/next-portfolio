'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { acceptInvite } from '@/api/oishii';
import { AuthMessage } from '@/components/auth/AuthButtons';
import { Button, JarIcon } from '@/components/oishii/OishiiUI';
import { OISHII_ROUTE } from '@/constants/routes';
import type { InvitePreview } from '@/types/oishii';

interface InviteLandingProps {
  token: string;
  invite: InvitePreview;
}

export const InviteLanding = ({ token, invite }: InviteLandingProps) => {
  const router = useRouter();
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAccept = async () => {
    setAccepting(true);
    setError(null);
    try {
      const result = await acceptInvite(token);
      router.push(`${OISHII_ROUTE}/${result.pantryId}`);
      router.refresh();
    } catch (err) {
      console.error(err);
      setError('Could not accept the invite. Please try again.');
      setAccepting(false);
    }
  };

  const isRevoked = invite.status === 'revoked';
  const isUsed = invite.status === 'accepted' && !invite.alreadyMember;
  const canJoin = !isRevoked && !isUsed;

  const status = isRevoked
    ? 'This invite has been revoked.'
    : isUsed
      ? 'This invite has already been used.'
      : invite.alreadyMember
        ? 'You’re already a member of this pantry.'
        : '';

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface p-8 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-link">
        <JarIcon className="h-7 w-7" />
      </span>
      <p className="mt-4 text-muted">
        <span className="font-semibold text-fg">{invite.inviterName}</span> invited you to their pantry
      </p>
      <h1 className="mt-1 font-oswald text-3xl text-fg">{invite.pantryName}</h1>

      <div className="mt-5 space-y-3 text-left">
        <AuthMessage isError={isRevoked} message={status} />
        <AuthMessage isError message={error ?? ''} />
      </div>

      <div className="mt-6">
        {canJoin ? (
          <Button onClick={handleAccept} disabled={accepting} className="w-full">
            {accepting ? 'Joining…' : invite.alreadyMember ? 'Go to pantry' : 'Join pantry'}
          </Button>
        ) : (
          <Link href={OISHII_ROUTE} className="text-link hover:underline">
            Go to your pantries
          </Link>
        )}
      </div>
    </div>
  );
};
