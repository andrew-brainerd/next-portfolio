'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { useFirebaseUser } from '@/hooks/useFirebaseUser';
import { joinFrisbeeGolfRoundByCode } from '@/api/scorebook';
import { SCOREBOOK_FRISBEE_GOLF_ROUTE } from 'constants/routes';
import { Button } from '@/components/Button';
import { ColorField, FIELD_CLASS, LABEL_CLASS } from '@/components/scorebook/ScorebookUI';
import { DEFAULT_DISC_COLOR } from '@/components/scorebook/PlayerColorDot';

export const JoinByCode = () => {
  const router = useRouter();
  const { user } = useFirebaseUser();
  const [nicknameInput, setNicknameInput] = useState<string | null>(null);
  const [color, setColor] = useState(DEFAULT_DISC_COLOR);
  const [code, setCode] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nickname = nicknameInput ?? user?.displayName ?? user?.email ?? '';

  const handleJoin = async () => {
    const trimmed = code.trim();
    if (trimmed.length < 5) {
      setError('Enter the 5-character code');
      return;
    }
    setPending(true);
    setError(null);
    try {
      const round = await joinFrisbeeGolfRoundByCode(trimmed, nickname.trim() || undefined, color);
      router.push(`${SCOREBOOK_FRISBEE_GOLF_ROUTE}/${round.id}`);
    } catch {
      setError('That code didn’t match a round that’s open to join.');
      setPending(false);
    }
  };

  return (
    <form
      className="space-y-4 rounded-xl border border-line bg-surface p-4 lg:sticky lg:top-4"
      onSubmit={e => {
        e.preventDefault();
        handleJoin();
      }}
    >
      <div>
        <h2 className="font-oswald text-lg text-fg">Join with a code</h2>
        <p className="text-sm text-muted">Ask whoever set up the round for their code.</p>
      </div>
      <div className="flex gap-2">
        <input
          value={code}
          onChange={e =>
            setCode(
              e.target.value
                .toUpperCase()
                .replace(/[^0-9A-Z]/g, '')
                .slice(0, 10)
            )
          }
          placeholder="ABC12"
          disabled={pending}
          aria-label="Join code"
          autoCapitalize="characters"
          autoComplete="off"
          className={`${FIELD_CLASS} min-w-0 flex-1 font-mono tracking-widest uppercase`}
        />
        <Button type="submit" disabled={pending}>
          {pending ? 'Joining…' : 'Join'}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div>
        <label htmlFor="join-code-nickname" className={LABEL_CLASS}>
          Nickname
        </label>
        <input
          id="join-code-nickname"
          value={nickname}
          onChange={e => setNicknameInput(e.target.value)}
          placeholder="Your name"
          disabled={pending}
          className={FIELD_CLASS}
        />
      </div>
      <ColorField
        id="join-code-color"
        label="Your frisbee color"
        value={color}
        onChange={setColor}
        disabled={pending}
      />
    </form>
  );
};
