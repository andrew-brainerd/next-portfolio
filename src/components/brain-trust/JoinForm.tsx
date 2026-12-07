'use client';

import { useState } from 'react';
import Link from 'next/link';

import { GOLD_BUTTON, PHONE_LABEL, PHONE_PANEL } from '@/components/brain-trust/phoneStyles';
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
  'w-full rounded-2xl border-2 border-bt-line/30 bg-bt-night/70 px-4 py-3 text-lg text-bt-cream placeholder:text-bt-mist/60 focus:border-bt-gold focus:outline-none';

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
    <form onSubmit={submit} className="flex w-full flex-col gap-4 short:gap-3">
      <div className="text-center">
        <p className={PHONE_LABEL}>Brain Trust · joining game</p>
        <p className="mt-2 flex justify-center gap-1.5" aria-label={`Game ${code}`}>
          {code.split('').map((letter, i) => (
            <span
              key={i}
              className="flex aspect-[4/5] w-[clamp(2.5rem,13vw,3.5rem)] items-center justify-center rounded-xl border-2 border-bt-gold/70 bg-bt-navy/80 font-oswald text-[clamp(1.75rem,9vw,2.5rem)] font-bold text-bt-gold"
            >
              {letter}
            </span>
          ))}
        </p>
      </div>
      <div className={`flex flex-col gap-4 ${PHONE_PANEL}`}>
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
      </div>
      <button type="submit" disabled={busy} className={GOLD_BUTTON}>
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
