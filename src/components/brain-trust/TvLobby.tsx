'use client';

import { useState } from 'react';

import { controlBrainTrustGame, startBrainTrustGame } from '@/api/brainTrust';
import { QrCode } from '@/components/brain-trust/QrCode';
import { rectStyle, STAGE } from '@/components/brain-trust/TvStage';
import { brainTrustJoinUrl, prepLabel } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

interface TvLobbyProps {
  game: BrainTrustGame;
  isOwner: boolean;
  origin: string;
  onChange: () => void;
}

export const TvLobby = ({ game, isOwner, origin, onChange }: TvLobbyProps) => {
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string>();
  const joinUrl = brainTrustJoinUrl(origin, game.joinCode);
  const prep = prepLabel(game);

  const start = async () => {
    setStarting(true);
    setError(undefined);
    const result = await startBrainTrustGame(game.id);
    if (!result.ok) {
      setError(result.message);
      setStarting(false);
    }
    onChange();
  };

  const kick = async (userId: string) => {
    await controlBrainTrustGame(game.id, 'kick', userId);
    onChange();
  };

  return (
    <>
      <div style={rectStyle(STAGE.board)} className="flex items-center gap-[2cqw]">
        <div className="min-w-0 flex-1 text-center">
          <p className="text-[1.6cqw] tracking-wide text-bt-mist uppercase">Join on your phone</p>
          <p className="text-[6.5cqw] leading-none font-bold tracking-[0.15em] text-bt-gold">{game.joinCode}</p>
          <p className="mt-[0.6cqw] truncate text-[1.25cqw] text-bt-mist">{joinUrl.replace(/^https?:\/\//, '')}</p>
        </div>
        <QrCode url={joinUrl} className="aspect-square h-full shrink-0 rounded-[0.6cqw] p-[0.4cqw]" />
      </div>

      <div
        style={{ ...rectStyle({ ...STAGE.strip, top: STAGE.slots[0]!.top, height: STAGE.strip.top + STAGE.strip.height - STAGE.slots[0]!.top }) }}
        className="flex flex-col gap-[1cqw] rounded-[1cqw] border-[0.15cqw] border-bt-line/50 bg-bt-navy/85 p-[1.4cqw] backdrop-blur-sm"
      >
        <div className="flex items-baseline justify-between">
          <p className="text-[1.8cqw] font-semibold">
            Players <span className="text-bt-mist">({game.players.length})</span>
          </p>
          {prep && <p className="text-[1.2cqw] text-bt-mist">{prep}</p>}
        </div>
        <ul className="flex flex-1 flex-wrap content-start gap-[0.8cqw] overflow-hidden">
          {game.players.length === 0 && <li className="text-[1.4cqw] text-bt-mist">Waiting for players to join…</li>}
          {game.players.map(player => (
            <li
              key={player.userId}
              className="flex animate-celebrate-pop items-center gap-[0.6cqw] rounded-full bg-bt-teal px-[1.2cqw] py-[0.4cqw] text-[1.5cqw]"
            >
              {player.displayName}
              {isOwner && player.userId !== game.ownerUserId && (
                <button
                  type="button"
                  aria-label={`Remove ${player.displayName}`}
                  className="cursor-pointer text-bt-cream/70 hover:text-bt-cream"
                  onClick={() => kick(player.userId)}
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
        {isOwner ? (
          <div className="flex items-center gap-[1.2cqw]">
            <button
              type="button"
              disabled={starting || game.players.length === 0}
              onClick={start}
              className="cursor-pointer rounded-[0.8cqw] bg-bt-coral px-[2.4cqw] py-[0.7cqw] text-[1.8cqw] font-bold text-bt-night uppercase transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {starting ? 'Warming up the host…' : 'Start the game'}
            </button>
            {error && <p className="text-[1.3cqw] text-bt-wrong">{error}</p>}
          </div>
        ) : (
          <p className="text-[1.4cqw] text-bt-mist">Waiting for the host to start…</p>
        )}
      </div>
    </>
  );
};
