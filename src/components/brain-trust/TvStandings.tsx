'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { rematchBrainTrustGame } from '@/api/brainTrust';
import { Avatar } from '@/components/brain-trust/Avatar';
import { rectStyle, STAGE } from '@/components/brain-trust/TvStage';
import { brainTrustRematchSettingsRoute, brainTrustTvRoute } from '@/constants/routes';
import {
  againLine,
  formatPoints,
  formatSeconds,
  hasRoom,
  roomRows,
  roomTitle,
  standings,
  winsLabel
} from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

interface TvStandingsProps {
  game: BrainTrustGame;
  isOwner: boolean;
}

const MEDALS = ['bg-bt-gold text-bt-night', 'bg-bt-mist text-bt-night', 'bg-bt-coral text-bt-night'];

const PLAIN_BUTTON =
  'cursor-pointer rounded-[0.8cqw] border-[0.15cqw] border-bt-line px-[2cqw] py-[0.5cqw] text-[1.5cqw] font-semibold text-bt-cream uppercase transition hover:bg-bt-line/30';

// The scoreboard after each round, and the final results with the per-player recap (TB-25).
export const TvStandings = ({ game, isOwner }: TvStandingsProps) => {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const final = game.status === 'completed';
  const [roomOpen, setRoomOpen] = useState(false);
  const room = final && hasRoom(game) ? game.room : undefined;
  const summary = new Map((game.summary ?? []).map(s => [s.userId, s]));
  const roundDone = game.current ? game.current.round + 1 : game.settings.rounds;

  const rows =
    room && roomOpen
      ? roomRows(room).map(({ player, rank, note }) => ({
          id: player.userId,
          name: player.displayName,
          avatar: player.avatar,
          rank,
          note,
          value: winsLabel(player.wins)
        }))
      : standings(game).map(({ player, score, rank }) => {
          const recap = final ? summary.get(player.userId) : undefined;
          const note =
            recap &&
            [
              `${recap.correct} of ${recap.answered} right`,
              ...(recap.bestTopic ? [`best at ${recap.bestTopic}`] : []),
              ...(recap.fastestMs !== null ? [`fastest ${formatSeconds(recap.fastestMs)}`] : [])
            ].join(' · ');
          return { id: player.userId, name: player.displayName, avatar: player.avatar, rank, note, value: formatPoints(score) };
        });

  // One column until rows would be cut off, then two. The notes fit while a column has four rows or fewer.
  const crowded = rows.length > (final ? 4 : 6);
  const perColumn = crowded ? Math.ceil(rows.length / 2) : rows.length;

  const rematch = async () => {
    if (game.rematch) {
      router.push(brainTrustTvRoute(game.rematch.gameId));
      return;
    }
    setBusy(true);
    const result = await rematchBrainTrustGame(game.id);
    if (result.ok) {
      router.push(brainTrustTvRoute(result.data.id));
      return;
    }
    setBusy(false);
    setError(result.message);
  };

  return (
    <div
      style={rectStyle(STAGE.panel)}
      className="flex animate-fade flex-col gap-[1cqw] rounded-[2cqw] border-[0.2cqw] border-bt-line/60 bg-bt-navy/90 p-[1.8cqw] backdrop-blur"
    >
      <p className="text-center text-[2.6cqw] font-bold tracking-wide text-bt-gold uppercase">
        {room && roomOpen
          ? roomTitle(room)
          : final
            ? 'Final scores'
            : `After round ${roundDone} of ${game.settings.rounds}`}
      </p>
      <ol
        className={`min-h-0 flex-1 overflow-hidden ${
          crowded ? 'grid grid-flow-col grid-cols-2 content-start gap-x-[1cqw] gap-y-[0.4cqw]' : 'flex flex-col gap-[0.6cqw]'
        }`}
        style={crowded ? { gridTemplateRows: `repeat(${perColumn}, auto)` } : undefined}
      >
        {rows.map(({ id, name, avatar, rank, note, value }) => (
          <li key={id} className="flex items-center min-w-0 gap-[0.8cqw] rounded-[0.8cqw] bg-bt-night/60 px-[1cqw] py-[0.3cqw]">
            <span
              className={`flex aspect-square w-[2.6cqw] shrink-0 items-center justify-center rounded-full text-[1.4cqw] font-bold ${
                MEDALS[rank - 1] ?? 'bg-bt-panel'
              }`}
            >
              {rank}
            </span>
            <Avatar id={avatar} animals={game.settings.animals} className={crowded ? 'w-[2.6cqw]' : 'w-[3cqw]'} />
            <div className="min-w-0 flex-1">
              <p className={`truncate font-semibold ${crowded ? 'text-[1.5cqw]' : 'text-[1.8cqw]'}`}>{name}</p>
              {note && perColumn <= 4 && <p className="truncate text-[1.1cqw] text-bt-mist">{note}</p>}
            </div>
            <span className={`font-bold whitespace-nowrap text-bt-gold tabular-nums ${crowded ? 'text-[1.6cqw]' : 'text-[2cqw]'}`}>{value}</span>
          </li>
        ))}
      </ol>
      {final && againLine(game) && (
        <p className="text-center text-[1.5cqw] font-semibold text-bt-gold">{againLine(game)}</p>
      )}
      {final && (isOwner || game.rematch || room) && (
        <div className="flex items-center justify-center gap-[1.2cqw]">
          {(isOwner || game.rematch) && (
            <button
              type="button"
              disabled={busy}
              onClick={rematch}
              className="cursor-pointer rounded-[0.8cqw] bg-bt-coral px-[2.4cqw] py-[0.6cqw] text-[1.6cqw] font-bold text-bt-night uppercase transition hover:brightness-110 disabled:opacity-50"
            >
              {game.rematch ? 'Go to the rematch' : 'Play again'}
            </button>
          )}
          {room && (
            <button type="button" onClick={() => setRoomOpen(open => !open)} className={PLAIN_BUTTON}>
              {roomOpen ? 'Scores' : 'Room stats'}
            </button>
          )}
          {isOwner && !game.rematch && (
            <Link href={brainTrustRematchSettingsRoute(game.id)} className={PLAIN_BUTTON}>
              Change settings
            </Link>
          )}
          {error && <p className="text-[1.2cqw] text-bt-wrong">{error}</p>}
        </div>
      )}
    </div>
  );
};
