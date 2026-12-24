'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { bakeCookie } from '@/api/authentication';
import { Button } from '@/components/Button';
import { MAX_BUZZED_NAME_LENGTH } from '@/constants/buzzed';
import { BUZZED_ROUTE, LOGIN_ROUTE } from '@/constants/routes';
import { startGuestSession } from '@/utils/brainTrustGuest';
import { saveGuestName } from '@/utils/buzzedGuest';
import { firebaseAuth } from '@/utils/firebase';

interface GuestStartProps {
  code: string;
}

// The first step for someone who isn't signed in: a name is all it takes to play.
export const GuestStart = ({ code }: GuestStartProps) => {
  const router = useRouter();
  const [name, setName] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setPending(true);
    setError(null);
    try {
      saveGuestName(trimmed);
      await firebaseAuth.authStateReady();
      // A session cookie expires before its Firebase user, so a returning player keeps the same one.
      const user = firebaseAuth.currentUser;
      if (user) await bakeCookie(await user.getIdToken());
      else await startGuestSession();
      router.refresh();
    } catch {
      setError('Couldn’t get you in. Try again in a moment.');
      setPending(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-md space-y-6">
      <div className="rounded-lg border border-line bg-surface p-6 text-center">
        <p className="text-sm text-muted">You’re joining game</p>
        <h1 className="mt-1 font-mono text-4xl font-bold tracking-[0.3em] text-fg">{code}</h1>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm text-muted">Your name</span>
        <input
          type="text"
          value={name}
          maxLength={MAX_BUZZED_NAME_LENGTH}
          autoComplete="nickname"
          required
          onChange={e => setName(e.target.value)}
          className="w-full rounded-md border border-line bg-surface px-3 py-2 text-base text-fg placeholder:text-subtle focus:border-focus focus:outline-none"
        />
      </label>

      {error && <p className="text-sm text-danger">{error}</p>}

      <Button type="submit" size="lg" className="w-full" disabled={pending || !name.trim()}>
        {pending ? 'One moment…' : 'Continue'}
      </Button>

      <p className="text-center text-sm text-muted">
        Have an account?{' '}
        <Link
          href={`${LOGIN_ROUTE}?from=${encodeURIComponent(`${BUZZED_ROUTE}/join/${code}`)}`}
          className="text-link underline hover:opacity-80"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
};
