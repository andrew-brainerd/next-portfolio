'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { joinBrainTrustGame, leaveBrainTrustGame, rematchBrainTrustGame } from '@/api/brainTrust';
import { JoinForm } from '@/components/brain-trust/JoinForm';
import { OwnerControls } from '@/components/brain-trust/OwnerControls';
import { PhoneAnswer } from '@/components/brain-trust/PhoneAnswer';
import { PhoneReveal } from '@/components/brain-trust/PhoneReveal';
import { useBrainTrustGame, useBrainTrustNow, useBrainTrustTicker } from '@/hooks/useBrainTrustGame';
import { useWakeLock } from '@/hooks/useWakeLock';
import { BRAIN_TRUST_PHONE_ADVANCE_DELAY_MS } from '@/constants/brainTrust';
import { BRAIN_TRUST_ROUTE, brainTrustPlayRoute, brainTrustTvRoute } from '@/constants/routes';
import { currentBrainTrustSession, startGuestSession, type BrainTrustSession } from '@/utils/brainTrustGuest';
import { firebaseAuth } from '@/utils/firebase';
import { formatPoints, formatSeconds, phaseLabel, prepLabel, standings } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

interface PlayScreenProps {
  code: string;
}

const GUEST_NAME_KEY = 'brainTrustGuestName';

const SMALL_BUTTON = 'cursor-pointer rounded-lg border-2 border-bt-line/30 px-3 py-1.5 text-sm text-bt-cream disabled:opacity-40';

export const PlayScreen = ({ code }: PlayScreenProps) => {
  const router = useRouter();
  const [session, setSession] = useState<BrainTrustSession>();
  const [gameId, setGameId] = useState<string>();
  const [initial, setInitial] = useState<BrainTrustGame>();
  const [needsForm, setNeedsForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [initialName] = useState(() => (typeof window === 'undefined' ? '' : (localStorage.getItem(GUEST_NAME_KEY) ?? '')));

  const join = useCallback(
    async (displayName?: string, interests?: string[]) => {
      const result = await joinBrainTrustGame({ code, displayName, interests });
      if (result.ok) {
        setInitial(result.data);
        setGameId(result.data.id);
        setNeedsForm(false);
        return;
      }
      if (result.status === 404) setError('No game with that code. Check the TV and try again.');
      else setError(result.message);
      setNeedsForm(true);
    },
    [code]
  );

  // Rejoining is a no-op for players already in, so a reload lands straight back in the game.
  useEffect(() => {
    void currentBrainTrustSession().then(async found => {
      setSession(found);
      if (found === 'none') {
        setNeedsForm(true);
        return;
      }
      const result = await joinBrainTrustGame({ code });
      if (result.ok) {
        setInitial(result.data);
        setGameId(result.data.id);
      } else if (result.status === 400) {
        setNeedsForm(true);
      } else {
        setError(result.status === 404 ? 'No game with that code. Check the TV and try again.' : result.message);
        setNeedsForm(true);
      }
    });
  }, [code]);

  const submit = async (displayName: string, interests: string[]) => {
    setBusy(true);
    setError(undefined);
    try {
      if (session === 'none') {
        await startGuestSession();
        setSession('guest');
      }
      if (displayName) localStorage.setItem(GUEST_NAME_KEY, displayName);
      await join(displayName || undefined, interests);
    } catch {
      setError("Couldn't start a guest session. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  if (!gameId) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center bg-bt-night p-6 text-bt-cream">
        {!session || !needsForm ? (
          <p className="text-bt-mist">Finding your game…</p>
        ) : (
          <JoinForm code={code} session={session} initialName={initialName} busy={busy} error={error} onJoin={submit} />
        )}
      </main>
    );
  }

  return <PlayGame gameId={gameId} initial={initial} onRematch={joinCode => router.push(brainTrustPlayRoute(joinCode))} />;
};

interface PlayGameProps {
  gameId: string;
  initial?: BrainTrustGame;
  onRematch: (joinCode: string) => void;
}

const PlayGame = ({ gameId, initial, onRematch }: PlayGameProps) => {
  const router = useRouter();
  const { game, refetch, serverNow } = useBrainTrustGame(gameId, initial);
  const now = useBrainTrustNow(serverNow);
  const [rematchError, setRematchError] = useState<string>();
  useBrainTrustTicker(game, serverNow, refetch, BRAIN_TRUST_PHONE_ADVANCE_DELAY_MS);
  useWakeLock(true);

  if (!game) return null;
  const userId = firebaseAuth.currentUser?.uid ?? '';
  const me = game.players.find(p => p.userId === userId);
  const isOwner = game.ownerUserId === userId;
  const rows = standings(game);
  const mine = rows.find(r => r.player.userId === userId);
  const recap = game.summary?.find(s => s.userId === userId);

  const startRematch = async () => {
    const result = await rematchBrainTrustGame(game.id);
    if (result.ok) onRematch(result.data.joinCode);
    else setRematchError(result.message);
  };

  return (
    <main className="flex min-h-dvh flex-col gap-4 bg-bt-night p-5 text-bt-cream">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-oswald text-xl font-bold text-bt-gold">{me?.displayName ?? 'Watching'}</p>
          <p className="truncate text-xs text-bt-mist">{game.status === 'lobby' ? `Game ${game.joinCode}` : phaseLabel(game)}</p>
        </div>
        {mine && game.status !== 'lobby' && (
          <p className="font-oswald text-2xl font-bold tabular-nums">{formatPoints(mine.score)}</p>
        )}
      </header>

      {game.status === 'lobby' && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <p className="font-oswald text-4xl font-bold">{me ? "You're in!" : 'Watching this game'}</p>
          <p className="text-bt-mist">Watch the TV. The game starts when the host is ready.</p>
          {prepLabel(game) && <p className="text-sm text-bt-mist">{prepLabel(game)}</p>}
          <ul className="flex flex-wrap justify-center gap-2">
            {game.players.map(p => (
              <li key={p.userId} className={`rounded-full px-3 py-1 ${p.userId === userId ? 'bg-bt-coral text-bt-night' : 'bg-bt-teal'}`}>
                {p.displayName}
              </li>
            ))}
          </ul>
          {isOwner && (
            <Link href={brainTrustTvRoute(game.id)} className="text-bt-gold underline">
              Open the TV screen
            </Link>
          )}
          {me && !isOwner && (
            <button
              type="button"
              className={SMALL_BUTTON}
              onClick={async () => {
                await leaveBrainTrustGame(game.id);
                router.push(BRAIN_TRUST_ROUTE);
              }}
            >
              Leave game
            </button>
          )}
        </div>
      )}

      {game.status === 'intro' && game.question && (
        <div key={game.question.key} className="flex flex-1 animate-fade-in-up flex-col items-center justify-center gap-3 text-center">
          <p className="text-sm tracking-widest text-bt-mist uppercase">Get ready</p>
          <p className="font-oswald text-5xl leading-tight font-bold text-bt-gold">{game.question.topic}</p>
          {game.question.targetUserId === userId && <p className="text-lg">This one&apos;s for you!</p>}
        </div>
      )}

      {(game.status === 'reading' || game.status === 'question') && game.question && me && (
        <PhoneAnswer key={game.question.key} game={game} userId={userId} now={now} onChange={refetch} />
      )}
      {(game.status === 'reading' || game.status === 'question') && game.question && !me && (
        <div className="flex flex-1 items-center justify-center text-center text-lg">{game.question.prompt}</div>
      )}

      {game.status === 'reveal' && game.question && (
        <PhoneReveal key={game.question.key} game={game} userId={userId} isPlayer={!!me} onChange={refetch} />
      )}

      {(game.status === 'scoreboard' || game.status === 'completed') && (
        <div className="flex flex-1 flex-col gap-4">
          {mine && (
            <div className="text-center">
              <p className="text-sm tracking-widest text-bt-mist uppercase">{game.status === 'completed' ? 'You finished' : 'You are'}</p>
              <p className="font-oswald text-5xl font-bold text-bt-gold">#{mine.rank}</p>
              {recap && (
                <p className="mt-1 text-sm text-bt-mist">
                  {recap.correct} of {recap.answered} right
                  {recap.bestTopic && ` · best at ${recap.bestTopic}`}
                  {recap.fastestMs !== null && ` · fastest ${formatSeconds(recap.fastestMs)}`}
                </p>
              )}
            </div>
          )}
          <ol className="flex flex-col gap-2">
            {rows.map(({ player, score, rank }) => (
              <li
                key={player.userId}
                className={`flex items-center justify-between rounded-xl px-4 py-2 ${player.userId === userId ? 'bg-bt-panel ring-2 ring-bt-gold' : 'bg-bt-navy'}`}
              >
                <span>
                  {rank}. {player.displayName}
                </span>
                <span className="font-oswald font-bold tabular-nums">{formatPoints(score)}</span>
              </li>
            ))}
          </ol>
          {game.status === 'completed' && game.rematch && (
            <button
              type="button"
              onClick={() => onRematch(game.rematch!.joinCode)}
              className="cursor-pointer rounded-xl bg-bt-coral py-4 font-oswald text-2xl font-bold text-bt-night uppercase"
            >
              Join the rematch
            </button>
          )}
          {game.status === 'completed' && !game.rematch && isOwner && (
            <button
              type="button"
              onClick={startRematch}
              className="cursor-pointer rounded-xl bg-bt-coral py-4 font-oswald text-2xl font-bold text-bt-night uppercase"
            >
              Play again
            </button>
          )}
          {rematchError && <p className="text-center text-bt-wrong">{rematchError}</p>}
        </div>
      )}

      {game.hostLine && game.status !== 'lobby' && (
        <p className="rounded-xl bg-bt-navy px-4 py-3 text-center text-sm text-bt-mist italic">{game.hostLine}</p>
      )}
      {game.paused && <p className="text-center font-oswald text-2xl text-bt-gold uppercase">Paused</p>}
      {isOwner && <OwnerControls game={game} onChange={refetch} className="justify-center" buttonClassName={SMALL_BUTTON} />}
    </main>
  );
};
