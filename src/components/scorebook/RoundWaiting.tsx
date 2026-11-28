'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { getFrisbeeGolfRound } from '@/api/scorebook';
import { useFrisbeeGolfRoundSync } from '@/hooks/useFrisbeeGolfRoundSync';
import { PlayerAvatar } from '@/components/scorebook/PlayerAvatar';
import type { FrisbeeGolfRound } from '@/types/scorebook';

interface RoundWaitingProps {
  initialRound: FrisbeeGolfRound;
}

export const RoundWaiting = ({ initialRound }: RoundWaitingProps) => {
  const router = useRouter();
  const [round, setRound] = useState(initialRound);

  useFrisbeeGolfRoundSync(initialRound.id, fresh => {
    // Once the gamemaster starts (or the round otherwise leaves setup), re-route
    // via the server so this player lands on the score-entry view.
    if (fresh.status !== 'setup') {
      router.refresh();
      return;
    }
    setRound(fresh);
  });

  return (
    <>
      <p className="text-muted italic mb-4">Waiting for the gamemaster to start the round.</p>

      <section className="mb-6">
        <h2 className="text-xl font-semibold text-fg mb-2">Players</h2>
        <ul className="space-y-1 text-muted">
          {round.players.map(player => (
            <li key={player.id} className="flex items-center gap-2">
              <PlayerAvatar
                userId={player.userId}
                displayName={player.displayName}
                photoURL={player.photoURL}
                color={player.color}
              />
              {player.displayName} <span className="text-xs text-subtle">({player.kind})</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-fg mb-2">Holes</h2>
        <ul className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-9 gap-2 text-center">
          {round.holes.map(hole => (
            <li key={hole.number} className="rounded border border-line bg-surface p-2">
              <div className="text-xs text-muted">Hole {hole.number}</div>
              <div className="text-lg text-fg">Par {hole.par}</div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};
