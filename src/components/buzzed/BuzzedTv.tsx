'use client';

import { useEffect, useState } from 'react';

import { setBuzzedScreen } from '@/api/buzzed';
import { TvBuzzedGame } from '@/components/buzzed/TvBuzzedGame';
import { TvBuzzedLobby } from '@/components/buzzed/TvBuzzedLobby';
import type { BuzzedGame } from '@/types/buzzed';

interface BuzzedTvProps {
  initialGame: BuzzedGame;
}

// The room's shared screen (BZ-36). Opening it moves the video here from the host's own page.
export const BuzzedTv = ({ initialGame }: BuzzedTvProps) => {
  const [game, setGame] = useState(initialGame);

  useEffect(() => {
    void setBuzzedScreen(initialGame.id, true).catch(() => undefined);
  }, [initialGame.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-canvas text-fg">
      <div className="@container aspect-video w-[min(100vw,177.78vh)]">
        {game.status === 'lobby' ? (
          <TvBuzzedLobby game={game} onChange={setGame} />
        ) : (
          <TvBuzzedGame initialGame={{ ...game, tv: true }} />
        )}
      </div>
    </div>
  );
};
