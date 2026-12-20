'use client';

import { useState } from 'react';
import Link from 'next/link';

import { HostCaption } from '@/components/brain-trust/HostCaption';
import { OwnerControls } from '@/components/brain-trust/OwnerControls';
import { TvLobby } from '@/components/brain-trust/TvLobby';
import { TvIntro } from '@/components/brain-trust/TvIntro';
import { TvQuestion } from '@/components/brain-trust/TvQuestion';
import { TvStage } from '@/components/brain-trust/TvStage';
import { TvStandings } from '@/components/brain-trust/TvStandings';
import { useBrainTrustAudio } from '@/hooks/useBrainTrustAudio';
import { useBrainTrustSound } from '@/hooks/useBrainTrustSound';
import { useBrainTrustGame, useBrainTrustNow, useBrainTrustTicker } from '@/hooks/useBrainTrustGame';
import { useFirebaseUser } from '@/hooks/useFirebaseUser';
import { useWakeLock } from '@/hooks/useWakeLock';
import { BRAIN_TRUST_ROUTE, LOGIN_ROUTE } from '@/constants/routes';
import { DEFAULT_BRAIN_TRUST_SETTINGS } from '@/constants/brainTrust';
import { hostPose } from '@/utils/brainTrust';
import { stageLayout } from '@/utils/brainTrustFormats';

interface TvScreenProps {
  gameId: string;
}

const LOBBY_LINE = 'Welcome to Brain Trust! Grab your phone and join in.';

export const TvScreen = ({ gameId }: TvScreenProps) => {
  const { game, error, refetch, serverNow } = useBrainTrustGame(gameId);
  const now = useBrainTrustNow(serverNow);
  const { user } = useFirebaseUser();
  const [origin] = useState(() => (typeof window === 'undefined' ? '' : window.location.origin));
  useBrainTrustTicker(game, serverNow, refetch);
  useWakeLock(true);
  const { soundOn, enableSound, speaking } = useBrainTrustAudio(game, serverNow);
  useBrainTrustSound(game, speaking, now);

  const host = game?.settings.host ?? DEFAULT_BRAIN_TRUST_SETTINGS.host;

  if (!game) {
    return (
      <TvStage host={host}>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-[1cqw] bg-bt-night/70 text-[2cqw]">
          <p>{error ?? 'Loading the show…'}</p>
          {error && (
            <div className="flex gap-[2cqw] text-[1.5cqw] text-bt-gold underline">
              <Link href={`${LOGIN_ROUTE}?from=${encodeURIComponent(`/brain-trust/tv/${gameId}`)}`}>Sign in</Link>
              <Link href={BRAIN_TRUST_ROUTE}>Brain Trust home</Link>
            </div>
          )}
        </div>
      </TvStage>
    );
  }

  const isOwner = user?.uid === game.ownerUserId;
  const live = game.status === 'reading' || game.status === 'question' || game.status === 'answer' || game.status === 'reveal';

  return (
    <TvStage
      host={host}
      pose={hostPose(game)}
      speaking={speaking}
      layout={game.status === 'lobby' ? 'none' : stageLayout(game)}
      wide={live || game.status === 'lobby'}
    >
      {game.status === 'lobby' && <TvLobby game={game} isOwner={isOwner} origin={origin} onChange={refetch} />}
      {game.status === 'intro' && <TvIntro game={game} now={now} />}
      {live && <TvQuestion game={game} now={now} />}
      {(game.status === 'scoreboard' || game.status === 'completed') && <TvStandings game={game} isOwner={isOwner} />}
      <HostCaption line={game.status === 'lobby' ? LOBBY_LINE : game.hostLine} />
      {!soundOn && game.status !== 'completed' && (
        <button
          type="button"
          onClick={enableSound}
          className="absolute top-[1.5%] right-[1.5%] cursor-pointer rounded-full bg-bt-night/80 px-[1.4cqw] py-[0.5cqw] text-[1.2cqw] text-bt-gold backdrop-blur-sm"
        >
          Click anywhere to turn on sound
        </button>
      )}

      {game.paused && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/55">
          <p className="rounded-[1cqw] bg-bt-navy px-[3cqw] py-[1.5cqw] text-[4cqw] font-bold tracking-widest text-bt-gold uppercase">
            Paused
          </p>
        </div>
      )}

      {isOwner && (
        <OwnerControls
          game={game}
          onChange={refetch}
          className="absolute top-[1.2%] left-[1%] text-[1.1cqw] opacity-30 transition-opacity hover:opacity-100 focus-within:opacity-100"
          buttonClassName="cursor-pointer rounded-[0.5cqw] bg-bt-night/80 px-[1cqw] py-[0.3cqw] text-bt-cream disabled:opacity-40"
        />
      )}
    </TvStage>
  );
};
