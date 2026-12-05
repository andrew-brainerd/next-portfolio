'use client';

import { useState } from 'react';
import Link from 'next/link';

import { BRAIN_TRUST_LIMITS } from '@/constants/brainTrust';
import { LOGIN_ROUTE } from '@/constants/routes';
import type { BrainTrustSession } from '@/utils/brainTrustGuest';

interface JoinFormProps {
  code: string;
  session: BrainTrustSession;
  initialName: string;
  busy: boolean;
  error?: string;
  onJoin: (displayName: string, interests: string[]) => void;
}

const INPUT =
  'w-full rounded-xl border-2 border-bt-line/30 bg-bt-navy px-4 py-3 text-lg text-bt-cream placeholder:text-bt-mist/60 focus:border-bt-gold focus:outline-none';

export const JoinForm = ({ code, session, initialName, busy, error, onJoin }: JoinFormProps) => {
  const [name, setName] = useState(initialName);
  const [interests, setInterests] = useState<string[]>(['', '', '']);
  const isAccount = session === 'account';

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    onJoin(
      name.trim(),
      interests.map(i => i.trim()).filter(Boolean)
    );
  };

  return (
    <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-4">
      <div className="text-center">
        <p className="text-sm tracking-widest text-bt-mist uppercase">Joining game</p>
        <p className="font-oswald text-5xl font-bold tracking-[0.15em] text-bt-gold">{code}</p>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-bt-mist">Your name</span>
        <input
          className={INPUT}
          value={name}
          maxLength={BRAIN_TRUST_LIMITS.displayName}
          autoComplete="nickname"
          placeholder={isAccount ? 'Leave blank to use your account name' : 'What should the host call you?'}
          onChange={event => setName(event.target.value)}
          required={!isAccount}
        />
      </label>
      {!isAccount && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-sm font-semibold text-bt-mist">Up to 3 things you know a lot about (optional)</legend>
          {interests.map((value, i) => (
            <input
              key={i}
              className={INPUT}
              value={value}
              maxLength={BRAIN_TRUST_LIMITS.topicLength}
              placeholder={['e.g. 90s anime', 'e.g. baking bread', 'e.g. Wisconsin sports'][i]}
              onChange={event => setInterests(list => list.map((item, j) => (j === i ? event.target.value : item)))}
            />
          ))}
        </fieldset>
      )}
      <button
        type="submit"
        disabled={busy}
        className="cursor-pointer rounded-xl bg-bt-coral py-4 font-oswald text-2xl font-bold tracking-wide text-bt-night uppercase disabled:opacity-60"
      >
        {busy ? 'Joining…' : "I'm in!"}
      </button>
      {error && <p className="text-center text-bt-wrong">{error}</p>}
      {!isAccount && (
        <p className="text-center text-sm text-bt-mist">
          Have an account?{' '}
          <Link href={`${LOGIN_ROUTE}?from=${encodeURIComponent(`/brain-trust/play/${code}`)}`} className="text-bt-gold underline">
            Sign in
          </Link>{' '}
          to use your saved interests.
        </p>
      )}
    </form>
  );
};
