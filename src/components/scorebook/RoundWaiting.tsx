'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { getFrisbeeGolfRound } from '@/api/scorebook';
import { useFrisbeeGolfRoundSync } from '@/hooks/useFrisbeeGolfRoundSync';
import { PlayerAvatar } from '@/components/scorebook/PlayerAvatar';
import { SECTION_TITLE_CLASS } from '@/components/scorebook/ScorebookUI';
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
      <p className="mb-6 rounded-xl border border-dashed border-line bg-surface px-4 py-6 text-center text-muted">Waiting for the gamemaster to start the round.</p>

      <section className="mb-6">
        <h2 className={SECTION_TITLE_CLASS}>Players</h2>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {round.players.map(player => (
            <li
              key={player.id}
              className="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pr-3 pl-1 text-sm text-fg"
            >
              <PlayerAvatar
                userId={player.userId}
                displayName={player.displayName}
                photoURL={player.photoURL}
                color={player.color}
              />
              {player.displayName}{player.kind === 'guest' && <span className="text-xs text-subtle">guest</span>}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className={SECTION_TITLE_CLASS}>Holes</h2>
        <ul className="m-0 grid list-none grid-cols-3 p-0 sm:grid-cols-6 lg:grid-cols-9 gap-2 text-center">
          {round.holes.map(hole => (
            <li key={hole.number} className="rounded-lg border border-line bg-surface p-2">
              <div className="text-xs text-muted">Hole {hole.number}</div>
              <div className="text-lg text-fg">Par {hole.par}</div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};
