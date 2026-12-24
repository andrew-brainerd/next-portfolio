'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';

import { TopicSummary } from '@/components/brain-trust/TopicSummary';
import { TopicsView } from '@/components/brain-trust/TopicsView';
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
  const [interests, setInterests] = useState<string[]>([]);
  const [editing, setEditing] = useState(false);
  const stopEditing = useCallback(() => setEditing(false), []);
  const isAccount = session === 'account';

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    onJoin(name.trim(), interests);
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
        <TopicSummary
          topics={interests}
          empty={`Up to ${BRAIN_TRUST_LIMITS.guestInterests} things you know a lot about. Optional.`}
          onEdit={() => setEditing(true)}
        />
      )}
      </div>
      <button type="submit" disabled={busy} className={GOLD_BUTTON}>
        {busy ? 'Joining…' : "I'm in!"}
      </button>
      {editing && (
        <TopicsView
          initial={interests}
          max={BRAIN_TRUST_LIMITS.guestInterests}
          onDone={topics => {
            setInterests(topics);
            stopEditing();
          }}
          onCancel={stopEditing}
        />
      )}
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
