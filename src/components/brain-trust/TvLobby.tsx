'use client';

import { useEffect, useState } from 'react';

import { controlBrainTrustGame, startBrainTrustGame } from '@/api/brainTrust';
import { Avatar, furStyle } from '@/components/brain-trust/Avatar';
import { QrCode } from '@/components/brain-trust/QrCode';
import { TvDebate } from '@/components/brain-trust/TvDebate';
import { rectStyle, WIDE } from '@/components/brain-trust/TvStage';
import { brainTrustJoinUrl, editorsLine, hasRoom, pickingLine, prepLabel, winsLabel, writingLine } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

const PRIMARY =
  'shrink-0 cursor-pointer rounded-[0.8cqw] bg-bt-gold px-[2cqw] py-[0.6cqw] text-[1.5cqw] font-bold whitespace-nowrap text-bt-night uppercase shadow-[0_0_1.5cqw_color-mix(in_srgb,var(--color-bt-gold)_45%,transparent)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50';
const SECONDARY =
  'cursor-pointer shrink-0 whitespace-nowrap rounded-[0.8cqw] border-[0.15cqw] border-bt-line px-[1.8cqw] py-[0.6cqw] text-[1.5cqw] font-semibold text-bt-cream uppercase transition hover:bg-bt-line/30';

// The type shrinks as the room fills, so every name fits (TM-01). The padding never changes (TB-04).
const CHIP_PAD = 'pr-[1.1cqw] py-[0.35cqw] pl-[0.6cqw]';
const chipSize = (count: number) => {
  if (count <= 6) return 'text-[1.8cqw]';
  if (count <= 9) return 'text-[1.45cqw]';
  return 'text-[1.05cqw] leading-tight';
};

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
  const writingAbout = writingLine(game);
  const writing = !!game.prep?.running && game.prep.ready < game.prep.needed;
  const [waiting, setWaiting] = useState(false);

  // Wins from the room's earlier games (spec TB-31).
  const wins = new Map(hasRoom(game) ? game.room!.players.map(p => [p.userId, p.wins]) : []);

  const editors = editorsLine(game);
  const picking = pickingLine(game);
  const autoStarting = waiting && !writing && !editors && !picking;
  const launching = starting || autoStarting;

  const requestStart = () =>
    startBrainTrustGame(game.id).then(result => {
      if (!result.ok) {
        setError(result.message);
        setStarting(false);
        setWaiting(false);
      }
      onChange();
    });

  const start = () => {
    setStarting(true);
    setError(undefined);
    void requestStart();
  };

  useEffect(() => {
    if (autoStarting) void requestStart();
    // Runs once each time the wait ends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStarting]);

  const kick = async (userId: string) => {
    await controlBrainTrustGame(game.id, 'kick', userId);
    onChange();
  };

  return (
    <>
      <div style={rectStyle(WIDE.board)} className="flex items-center gap-[2cqw]">
        <div className="min-w-0 flex-1 text-center">
          <p className="text-[1.9cqw] tracking-wide text-bt-mist uppercase">Join on your phone</p>
          <p className="text-[8cqw] leading-none font-bold tracking-[0.15em] text-bt-gold">{game.joinCode}</p>
          <p className="mt-[0.6cqw] truncate text-[1.5cqw] text-bt-mist">{joinUrl.replace(/^https?:\/\//, '')}</p>
        </div>
        <QrCode url={joinUrl} className="aspect-square h-full shrink-0 rounded-[0.6cqw] p-[0.4cqw]" />
      </div>

      <div
        style={rectStyle(WIDE.lobby)}
        className="flex flex-col gap-[1cqw] rounded-[2cqw] border-[0.15cqw] border-bt-line/50 bg-bt-navy/85 p-[1.4cqw] backdrop-blur-sm"
      >
        <div className="flex min-h-0 flex-1 gap-[1.6cqw]">
        <div className="flex min-w-0 flex-1 flex-col gap-[0.5cqw]">
        <div className="flex items-baseline justify-between gap-[1cqw]">
          <p className="text-[2cqw] font-semibold">
            Players <span className="text-bt-mist">({game.players.length})</span>
          </p>
          {prep && <p className="truncate text-[1.3cqw] text-bt-mist">{prep}</p>}
        </div>
        {writingAbout && <p className="truncate text-[1.3cqw] text-bt-gold">{writingAbout}</p>}
        <ul className="flex min-h-0 flex-1 flex-wrap content-start gap-x-[0.5cqw] gap-y-[0.35cqw] overflow-hidden">
          {game.players.length === 0 && <li className="text-[1.6cqw] text-bt-mist">Waiting for players to join…</li>}
          {game.players.map(player => (
            <li
              key={player.userId}
              style={furStyle(player)}
              className={`flex max-w-full animate-celebrate-pop items-center gap-[0.6cqw] truncate rounded-full bg-bt-teal ${CHIP_PAD} ${chipSize(game.players.length)}`}
            >
              <Avatar player={player} animals={game.settings.animals} className="w-[1.7em]" />
              <span className={`truncate ${player.avatar ? '' : 'pl-[0.5em]'}`}>
                {player.displayName}
                {!!wins.get(player.userId) && ` · ${winsLabel(wins.get(player.userId)!)}`}
              </span>
              {isOwner && player.userId !== game.ownerUserId && (
                <button
                  type="button"
                  aria-label={`Remove ${player.displayName}`}
                  className="cursor-pointer opacity-70 hover:opacity-100"
                  onClick={() => kick(player.userId)}
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
        </div>
        {game.debate && (
          <div className="flex min-h-0 w-[38%] shrink-0 flex-col justify-center-safe overflow-hidden border-l-[0.15cqw] border-bt-line/40 pl-[1.6cqw]">
            <TvDebate debate={game.debate} />
          </div>
        )}
        </div>
        {isOwner ? (
          <div className="flex items-center gap-[1.2cqw]">
            {launching ? (
              <p className="text-[1.8cqw] font-bold text-bt-gold uppercase">Warming up the host…</p>
            ) : editors ? (
              <>
                {!game.autoStart && (
                  <button type="button" onClick={() => setWaiting(!waiting)} className={waiting ? SECONDARY : PRIMARY}>
                    {waiting ? 'Cancel' : 'Start when ready'}
                  </button>
                )}
                <p className="min-w-0 truncate text-[1.5cqw] font-bold text-bt-gold">{editors}</p>
              </>
            ) : game.autoStart && game.players.length > 0 ? (
              <>
                <p className="text-[1.6cqw] font-bold text-bt-gold">{picking ?? 'Everyone’s in! Starting as soon as the questions are ready…'}</p>
                <button type="button" onClick={start} className={SECONDARY}>
                  Start now
                </button>
              </>
            ) : waiting ? (
              <>
                <p className="text-[1.4cqw] text-bt-cream">{picking ?? 'The game starts as soon as your questions are written.'}</p>
                <button type="button" onClick={() => setWaiting(false)} className={SECONDARY}>
                  Cancel
                </button>
              </>
            ) : writing || picking ? (
              <div className="flex items-center gap-[1.4cqw]">
                <div className="flex shrink-0 items-center gap-[1cqw]">
                  <button
                    type="button"
                    onClick={() => {
                      setError(undefined);
                      setWaiting(true);
                    }}
                    className={PRIMARY}
                  >
                    Start when ready
                  </button>
                  <button type="button" onClick={start} className={SECONDARY}>
                    Start now
                  </button>
                </div>
                {picking ? (
                  <p className="min-w-0 truncate text-[1.5cqw] font-bold text-bt-gold">{picking}</p>
                ) : (
                  <p className="min-w-0 text-[1.1cqw] leading-snug text-bt-mist">Start now fills the gaps with questions from past games.</p>
                )}
              </div>
            ) : (
              <button type="button" disabled={game.players.length === 0} onClick={start} className={PRIMARY}>
                Start the game
              </button>
            )}
            {error && <p className="text-[1.3cqw] text-bt-wrong">{error}</p>}
          </div>
        ) : (
          <p className="text-[1.4cqw] text-bt-mist">Waiting for the host to start…</p>
        )}
      </div>
    </>
  );
};
