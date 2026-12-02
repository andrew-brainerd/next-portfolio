'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { useFirebaseUser } from '@/hooks/useFirebaseUser';
import { joinFrisbeeGolfRound } from '@/api/scorebook';
import { SCOREBOOK_FRISBEE_GOLF_ROUTE } from 'constants/routes';
import { Button } from '@/components/Button';
import { ColorField, FIELD_CLASS, LABEL_CLASS } from '@/components/scorebook/ScorebookUI';
import { DEFAULT_DISC_COLOR } from '@/components/scorebook/PlayerColorDot';

interface JoinRoundProps {
  roundId: string;
}

export const JoinRound = ({ roundId }: JoinRoundProps) => {
  const router = useRouter();
  const { user, ready } = useFirebaseUser();
  const [nicknameInput, setNicknameInput] = useState<string | null>(null);
  const [color, setColor] = useState(DEFAULT_DISC_COLOR);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nickname = nicknameInput ?? user?.displayName ?? user?.email ?? '';

  const handleJoin = async () => {
    setJoining(true);
    setError(null);
    try {
      const round = await joinFrisbeeGolfRound(roundId, nickname.trim() || undefined, color);
      if (!round) {
        setError('Could not join this round.');
        setJoining(false);
        return;
      }
      router.replace(`${SCOREBOOK_FRISBEE_GOLF_ROUTE}/${roundId}`);
    } catch {
      setError('This round could not be joined — it may have already started.');
      setJoining(false);
    }
  };

  if (!ready) return null;
  if (!user) {
    return <div className="container mx-auto p-6 text-muted">Please sign in to join this round.</div>;
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-6 sm:py-8">
      <form
        className="space-y-4 rounded-xl border border-line bg-surface p-6 text-fg"
        onSubmit={e => {
          e.preventDefault();
          handleJoin();
        }}
      >
        <div>
          <h1 className="font-oswald text-3xl text-fg">Join the round</h1>
          <p className="mt-1 text-sm text-muted">Pick the name the group will see on the scoreboard.</p>
        </div>
        <div>
          <label htmlFor="join-nickname" className={LABEL_CLASS}>
            Your nickname
          </label>
          <input
            id="join-nickname"
            value={nickname}
            onChange={e => setNicknameInput(e.target.value)}
            disabled={joining}
            className={FIELD_CLASS}
          />
        </div>
        <ColorField id="join-color" label="Your frisbee color" value={color} onChange={setColor} disabled={joining} />
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="submit" disabled={joining || !nickname.trim()}>
            {joining ? 'Joining…' : 'Join round'}
          </Button>
          <Button variant="ghost" onClick={() => router.push(SCOREBOOK_FRISBEE_GOLF_ROUTE)} disabled={joining}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};
