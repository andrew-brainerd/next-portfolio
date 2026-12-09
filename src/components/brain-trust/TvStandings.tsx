'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { rematchBrainTrustGame } from '@/api/brainTrust';
import { rectStyle, STAGE } from '@/components/brain-trust/TvStage';
import { brainTrustRematchSettingsRoute, brainTrustTvRoute } from '@/constants/routes';
import { formatPoints, formatSeconds, standings } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

interface TvStandingsProps {
  game: BrainTrustGame;
  isOwner: boolean;
}

const MEDALS = ['bg-bt-gold text-bt-night', 'bg-bt-mist text-bt-night', 'bg-bt-coral text-bt-night'];

// The scoreboard after each round, and the final results with the per-player recap (TB-25).
export const TvStandings = ({ game, isOwner }: TvStandingsProps) => {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const final = game.status === 'completed';
  const rows = standings(game);
  const summary = new Map((game.summary ?? []).map(s => [s.userId, s]));
  const roundDone = game.current ? game.current.round + 1 : game.settings.rounds;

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
        {final ? 'Final scores' : `After round ${roundDone} of ${game.settings.rounds}`}
      </p>
      <ol className="flex flex-1 flex-col gap-[0.6cqw] overflow-hidden">
        {rows.map(({ player, score, rank }) => {
          const recap = summary.get(player.userId);
          return (
            <li key={player.userId} className="flex items-center gap-[1cqw] rounded-[0.8cqw] bg-bt-night/60 px-[1.2cqw] py-[0.5cqw]">
              <span
                className={`flex aspect-square w-[2.6cqw] shrink-0 items-center justify-center rounded-full text-[1.4cqw] font-bold ${
                  MEDALS[rank - 1] ?? 'bg-bt-panel'
                }`}
              >
                {rank}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[1.8cqw] font-semibold">{player.displayName}</p>
                {final && recap && (
                  <p className="truncate text-[1.1cqw] text-bt-mist">
                    {recap.correct} of {recap.answered} right
                    {recap.bestTopic && ` · best at ${recap.bestTopic}`}
                    {recap.fastestMs !== null && ` · fastest ${formatSeconds(recap.fastestMs)}`}
                  </p>
                )}
              </div>
              <span className="text-[2cqw] font-bold text-bt-gold tabular-nums">{formatPoints(score)}</span>
            </li>
          );
        })}
      </ol>
      {final && (isOwner || game.rematch) && (
        <div className="flex items-center justify-center gap-[1.2cqw]">
          <button
            type="button"
            disabled={busy}
            onClick={rematch}
            className="cursor-pointer rounded-[0.8cqw] bg-bt-coral px-[2.4cqw] py-[0.6cqw] text-[1.6cqw] font-bold text-bt-night uppercase transition hover:brightness-110 disabled:opacity-50"
          >
            {game.rematch ? 'Go to the rematch' : 'Play again'}
          </button>
          {isOwner && !game.rematch && (
            <Link
              href={brainTrustRematchSettingsRoute(game.id)}
              className="rounded-[0.8cqw] border-[0.15cqw] border-bt-line px-[2cqw] py-[0.5cqw] text-[1.5cqw] font-semibold text-bt-cream uppercase transition hover:bg-bt-line/30"
            >
              Change settings
            </Link>
          )}
          {error && <p className="text-[1.2cqw] text-bt-wrong">{error}</p>}
        </div>
      )}
    </div>
  );
};
