'use client';

import { useState } from 'react';
import Link from 'next/link';

import { startBuzzedGame } from '@/api/buzzed';
import { QrCode } from '@/components/brain-trust/QrCode';
import { PlayerBadge } from '@/components/buzzed/PlayerBadge';
import { TV_BUTTON, TV_BUTTON_PRIMARY } from '@/components/buzzed/tvStyles';
import { MIN_BUZZED_PLAYERS } from '@/constants/buzzed';
import { BUZZED_ROUTE, buzzedGameRoute } from '@/constants/routes';
import { useBuzzedGameSync } from '@/hooks/useBuzzedGameSync';
import { youTubeThumbnail } from '@/utils/buzzed';
import type { BuzzedGame } from '@/types/buzzed';

interface TvBuzzedLobbyProps {
  game: BuzzedGame;
  onChange: (game: BuzzedGame) => void;
}

export const TvBuzzedLobby = ({ game, onChange }: TvBuzzedLobbyProps) => {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  useBuzzedGameSync(game.id, onChange);

  const start = async () => {
    setPending(true);
    setFailed(false);
    try {
      onChange(await startBuzzedGame(game.id));
    } catch {
      setFailed(true);
      setPending(false);
    }
  };

  const missing = !game.videoId
    ? 'Pick a video on the game page first'
    : game.players.length < MIN_BUZZED_PLAYERS
      ? `Needs at least ${MIN_BUZZED_PLAYERS} players`
      : undefined;

  return (
    <div className="flex h-full gap-[3cqw] p-[3cqw]">
      <div className="flex w-[30cqw] shrink-0 flex-col items-center justify-center gap-[1.2cqw] rounded-[1.5cqw] border border-line bg-surface p-[2cqw] text-center">
        <p className="text-[1.6cqw] text-muted">Scan to join. No account needed.</p>
        <QrCode
          url={`https://brainerd.dev${BUZZED_ROUTE}/join/${game.joinCode}`}
          className="size-[23cqw] overflow-hidden rounded-[1cqw]"
        />
        <p className="font-mono text-[4.6cqw] leading-none font-bold tracking-[0.2em]">{game.joinCode}</p>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-[1.6cqw]">
        <div className="flex items-center gap-[1.5cqw]">
          {game.videoId && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={youTubeThumbnail(game.videoId)} alt="" className="w-[12cqw] rounded-[0.6cqw]" />
          )}
          <h1 className="min-w-0 flex-1 truncate font-oswald text-[4cqw] leading-tight">{game.name}</h1>
        </div>

        <p className="text-[1.6cqw] text-muted">Players ({game.players.length})</p>
        <ul className="grid min-h-0 flex-1 grid-cols-3 content-start gap-[0.9cqw] overflow-hidden">
          {game.players.map(player => (
            <li
              key={player.userId}
              className="flex min-w-0 items-center gap-[0.8cqw] rounded-full border border-line bg-surface p-[0.4cqw] pr-[1.2cqw] text-[1.7cqw]"
            >
              <PlayerBadge player={player} className="w-[3.4cqw]" />
              <span className="truncate">{player.displayName}</span>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-[1.2cqw]">
          <button type="button" disabled={!!missing || pending} onClick={start} className={TV_BUTTON_PRIMARY}>
            Start game
          </button>
          <Link href={buzzedGameRoute(game.id)} className={TV_BUTTON}>
            Game page
          </Link>
          <p className={`text-[1.3cqw] ${failed ? 'text-danger' : 'text-muted'}`}>
            {failed ? 'Couldn’t start. Try again.' : missing}
          </p>
        </div>
      </div>
    </div>
  );
};
