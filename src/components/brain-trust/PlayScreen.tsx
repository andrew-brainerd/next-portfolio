'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { joinBrainTrustGame, leaveBrainTrustGame } from '@/api/brainTrust';
import { Avatar, furStyle } from '@/components/brain-trust/Avatar';
import { JoinForm } from '@/components/brain-trust/JoinForm';
import { OwnerControls } from '@/components/brain-trust/OwnerControls';
import { PauseButton, PausedScreen } from '@/components/brain-trust/PauseControl';
import { PhoneAgain } from '@/components/brain-trust/PhoneAgain';
import { PhoneDiscard } from '@/components/brain-trust/PhoneDiscard';
import { PhoneAnswer } from '@/components/brain-trust/PhoneAnswer';
import { PhoneAvatar } from '@/components/brain-trust/PhoneAvatar';
import { PhoneDebate } from '@/components/brain-trust/PhoneDebate';
import { PhoneName } from '@/components/brain-trust/PhoneName';
import { PhoneReveal } from '@/components/brain-trust/PhoneReveal';
import { PhoneRoom } from '@/components/brain-trust/PhoneRoom';
import { PhoneTheme } from '@/components/brain-trust/PhoneTheme';
import { PhoneTopics } from '@/components/brain-trust/PhoneTopics';
import { PhoneWager } from '@/components/brain-trust/PhoneWager';
import { PHONE_LABEL, PHONE_PANEL, PROMPT_TEXT, SMALL_BUTTON } from '@/components/brain-trust/phoneStyles';
import { CHOICE_BG, CHOICE_TEXT } from '@/components/brain-trust/choiceStyles';
import { useBrainTrustDebateRefresh, useBrainTrustGame, useBrainTrustNow, useBrainTrustTicker } from '@/hooks/useBrainTrustGame';
import { RejoinForm } from '@/components/brain-trust/RejoinForm';
import { useWakeLock } from '@/hooks/useWakeLock';
import {
  BRAIN_TRUST_AVATAR_COLOR_KEY,
  BRAIN_TRUST_AVATAR_KEY,
  BRAIN_TRUST_GUEST_NAME_KEY,
  BRAIN_TRUST_PHONE_ADVANCE_DELAY_MS,
  BRAIN_TRUST_PHONE_SHOW_EARLY_MS,
  brainTrustHostArt
} from '@/constants/brainTrust';
import { BRAIN_TRUST_ROUTE, brainTrustPlayRoute } from '@/constants/routes';
import { currentBrainTrustSession, startGuestSession, type BrainTrustSession } from '@/utils/brainTrustGuest';
import { firebaseAuth } from '@/utils/firebase';
import { canAnswer, editorsLine, formatPoints, formatSeconds, opensTheme, pickingLine, playerName, prepLabel, shortPhaseLabel, standings } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

interface PlayScreenProps {
  code: string;
}

// Fills the phone, keeps clear of the notch and home bar, and stays phone-width on a tablet.
const SHELL =
  'relative mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 pt-[max(1rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] text-bt-cream landscape:max-w-3xl short:gap-2 short:pt-[max(0.5rem,env(safe-area-inset-top))] short:pb-[max(0.5rem,env(safe-area-inset-bottom))]';

// This phone's last pick. A signed-in player's profile has its own.
const storedLook = () => ({
  avatar: localStorage.getItem(BRAIN_TRUST_AVATAR_KEY) ?? undefined,
  avatarColor: localStorage.getItem(BRAIN_TRUST_AVATAR_COLOR_KEY) ?? undefined
});

// A full lobby is a 409 too.
const hasStarted = (result: { status?: number; message: string }) => result.status === 409 && result.message.includes('started');

export const PlayScreen = ({ code }: PlayScreenProps) => {
  const router = useRouter();
  const [session, setSession] = useState<BrainTrustSession>();
  const [gameId, setGameId] = useState<string>();
  const [initial, setInitial] = useState<BrainTrustGame>();
  const [needsForm, setNeedsForm] = useState(false);
  const [rejoining, setRejoining] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [initialName] = useState(() => (typeof window === 'undefined' ? '' : (localStorage.getItem(BRAIN_TRUST_GUEST_NAME_KEY) ?? '')));

  const join = useCallback(
    async (displayName?: string, interests?: string[], seat?: string) => {
      const result = await joinBrainTrustGame({ code, displayName, interests, seat, ...storedLook() });
      if (result.ok) {
        setInitial(result.data);
        setGameId(result.data.id);
        setNeedsForm(false);
        setRejoining(false);
        return;
      }
      if (hasStarted(result) && !seat) {
        setRejoining(true);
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
      const result = await joinBrainTrustGame({ code, ...(found === 'guest' ? storedLook() : {}) });
      if (result.ok) {
        setInitial(result.data);
        setGameId(result.data.id);
      } else if (hasStarted(result)) {
        setNeedsForm(true);
        setRejoining(true);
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
      if (displayName) localStorage.setItem(BRAIN_TRUST_GUEST_NAME_KEY, displayName);
      await join(displayName || undefined, interests);
    } catch {
      setError("Couldn't start a guest session. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  const takeSeat = async (seat: string) => {
    setBusy(true);
    setError(undefined);
    await join(undefined, undefined, seat);
    setBusy(false);
  };

  if (!gameId) {
    return (
      <main className={`${SHELL} items-center justify-center`}>
        {!session || !needsForm ? (
          <p className="font-oswald text-xl text-bt-mist">Finding your game…</p>
        ) : rejoining ? (
          <RejoinForm
            code={code}
            busy={busy}
            error={error}
            onPick={takeSeat}
            onBack={() => {
              setRejoining(false);
              setError(undefined);
            }}
          />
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
  const { game, refetch, serverNow } = useBrainTrustGame(gameId, initial, BRAIN_TRUST_PHONE_SHOW_EARLY_MS);
  const now = useBrainTrustNow(serverNow);
  useBrainTrustTicker(game, serverNow, refetch, BRAIN_TRUST_PHONE_ADVANCE_DELAY_MS);
  useWakeLock(true);

  // A voter goes along to the next game by itself (spec TB-30).
  const userId = firebaseAuth.currentUser?.uid ?? '';
  const nextCode = game?.again?.inUserIds.includes(userId) ? game.rematch?.joinCode : undefined;
  useEffect(() => {
    if (nextCode) router.push(brainTrustPlayRoute(nextCode));
  }, [nextCode, router]);

  if (!game) return null;
  return (
    <PhoneGameView
      game={game}
      userId={userId}
      now={now}
      serverNow={serverNow}
      onChange={refetch}
      onRematch={onRematch}
      onLeave={async () => {
        await leaveBrainTrustGame(game.id);
        router.push(BRAIN_TRUST_ROUTE);
      }}
    />
  );
};

interface PhoneGameViewProps {
  game: BrainTrustGame;
  userId: string;
  now: number;
  serverNow: () => number;
  onChange: () => void | Promise<void>;
  onRematch: (joinCode: string) => void;
  onLeave: () => void;
}

export const PhoneGameView = ({ game, userId, now, serverNow, onChange, onRematch, onLeave }: PhoneGameViewProps) => {
  const me = game.players.find(p => p.userId === userId);
  const isOwner = game.ownerUserId === userId;
  const rows = standings(game);
  const mine = rows.find(r => r.player.userId === userId);
  const recap = game.summary?.find(s => s.userId === userId);
  const asking = (game.status === 'reading' || game.status === 'question') && game.question;
  useBrainTrustDebateRefresh(game, onChange);

  return (
    <div data-bt-colors={game.settings.colors} className="relative min-h-dvh overflow-hidden bg-bt-night">
      {/* eslint-disable-next-line @next/next/no-img-element -- blurred stage art behind the controller */}
      <img src={brainTrustHostArt(game.settings.host, 'idle')} alt="" className="pointer-events-none fixed inset-0 size-full scale-110 object-cover opacity-20 blur-xl" />
      <main className={SHELL}>
        <header className="flex items-center justify-between gap-3 rounded-full border-2 border-bt-line/40 bg-bt-night/70 py-1.5 pr-1.5 pl-1.5 backdrop-blur short:py-1">
          <Avatar player={me} animals={game.settings.animals} className="w-11 short:w-9" />
          <div className={`min-w-0 flex-1 ${me?.avatar ? '' : 'pl-2.5'}`}>
            <p className="truncate font-oswald text-lg leading-tight font-bold text-bt-gold">{me?.displayName ?? 'Watching'}</p>
            <p className="truncate text-xs text-bt-mist">{game.status === 'lobby' ? `Game ${game.joinCode}` : shortPhaseLabel(game)}</p>
          </div>
          {mine && game.status !== 'lobby' ? (
            <div className="flex shrink-0 items-center gap-2">
              <p className="rounded-full bg-bt-gold px-4 py-1 font-oswald text-xl font-bold text-bt-night tabular-nums short:py-0.5 short:text-lg">{formatPoints(mine.score)}</p>
              {game.status !== 'completed' && !game.paused && <PauseButton game={game} onChange={onChange} />}
            </div>
          ) : (
            <span className="h-9" />
          )}
        </header>

        {game.status === 'lobby' && (
          <div className="flex flex-1 animate-fade-in-up flex-col items-center justify-center gap-4 text-center">
            <p className="font-oswald text-[clamp(2.5rem,13vw,4rem)] leading-none font-bold text-bt-cream drop-shadow-[0_0_18px_color-mix(in_srgb,var(--color-bt-gold)_35%,transparent)]">
              {me ? "You're in!" : 'Watching'}
            </p>
            <p className="text-bt-mist">
              {editorsLine(game) ??
                (me?.picking ? 'Pick your look and topics, then lock in.' : pickingLine(game)) ??
                (game.autoStart ? "Everyone's in! The next game is about to start." : 'Watch the TV. The game starts when the host is ready.')}
            </p>
            {prepLabel(game) && <p className="text-sm text-bt-mist">{prepLabel(game)}</p>}
            <div className={`w-full ${PHONE_PANEL}`}>
              <p className={PHONE_LABEL}>Players · {game.players.length}</p>
              <ul className="mt-3 flex flex-wrap justify-center gap-2">
                {game.players.map(p => (
                  <li
                    key={p.userId}
                    style={furStyle(p)}
                    className={`flex max-w-full items-center gap-2 rounded-full py-2 pr-5 pl-2.5 font-oswald font-bold bg-bt-teal text-bt-cream ${p.userId === userId ? 'ring-2 ring-bt-cream' : ''}`}
                  >
                    <Avatar player={p} animals={game.settings.animals} className="w-7" />
                    <span className={`truncate ${p.avatar ? '' : 'pl-2'}`}>{p.displayName}</span>
                  </li>
                ))}
              </ul>
            </div>
            {me && <PhoneAvatar game={game} player={me} onChange={onChange} />}
            {me && <PhoneName gameId={game.id} player={me} onChange={onChange} />}
            <PhoneRoom game={game} userId={userId} />
            {me && game.debate && <PhoneDebate gameId={game.id} debate={game.debate} onChange={onChange} />}
            {me && <PhoneTopics game={game} player={me} onChange={onChange} />}
            {me && !isOwner && (
              <button type="button" className={SMALL_BUTTON} onClick={onLeave}>
                Leave game
              </button>
            )}
          </div>
        )}

        {game.status === 'intro' && game.question && (
          <div key={game.question.key} className="flex flex-1 animate-fade-in-up flex-col items-center justify-center gap-3 text-center">
            {opensTheme(game) && <PhoneTheme theme={game.question.theme!} round={game.question.round} rounds={game.settings.rounds} />}
            <p className={PHONE_LABEL}>{opensTheme(game) ? 'First up' : 'Get ready'}</p>
            <p className="font-oswald text-[clamp(2.5rem,12vw,4rem)] leading-tight font-bold break-words text-bt-gold drop-shadow-[0_0_18px_color-mix(in_srgb,var(--color-bt-gold)_40%,transparent)]">
              {game.question.topic}
            </p>
            {game.question.targetUserId === userId && (
              <p className="rounded-full bg-bt-gold px-4 py-1 font-oswald text-lg font-bold text-bt-night">This one&apos;s for you!</p>
            )}
          </div>
        )}

        {game.status === 'wager' && game.question && <PhoneWager key={game.question.key} game={game} now={now} onChange={onChange} />}

        {asking && me && canAnswer(game, userId) && (
          <PhoneAnswer key={game.question!.key} game={game} userId={userId} now={now} serverNow={serverNow} onChange={onChange} />
        )}
        {asking && me && !canAnswer(game, userId) && (
          <div className="flex flex-1 flex-col justify-center gap-3 text-center">
            <p className={`w-full ${PHONE_PANEL} ${PROMPT_TEXT}`}>{game.question!.prompt}</p>
            <p className="text-bt-mist">
              Tie-breaker: only {game.question!.tiebreakUserIds!.map(id => playerName(game, id) ?? 'a player').join(' and ')}{' '}
              answer this one.
            </p>
          </div>
        )}
        {asking && !me && (
          <div className="flex flex-1 items-center">
            <p className={`w-full text-center ${PHONE_PANEL} ${PROMPT_TEXT}`}>{game.question!.prompt}</p>
          </div>
        )}

        {(game.status === 'answer' || game.status === 'reveal') && game.question && (
          <PhoneReveal key={game.question.key} game={game} userId={userId} isPlayer={!!me} onChange={onChange} />
        )}

        {(game.status === 'scoreboard' || game.status === 'completed') && (
          <div className="flex flex-1 animate-fade-in-up flex-col gap-4 short:gap-2">
            {mine && (
              <div className="flex flex-col items-center text-center">
                <p className={PHONE_LABEL}>{game.status === 'completed' ? 'You finished' : 'You are'}</p>
                <p className="font-oswald text-[clamp(3rem,16vw,5rem)] leading-none font-bold text-bt-gold drop-shadow-[0_0_18px_color-mix(in_srgb,var(--color-bt-gold)_40%,transparent)]">
                  #{mine.rank}
                </p>
                {recap && (
                  <p className="mt-1 text-sm text-bt-mist">
                    {recap.correct} of {recap.answered} right
                    {recap.bestTopic && ` · best at ${recap.bestTopic}`}
                    {recap.fastestMs !== null && ` · fastest ${formatSeconds(recap.fastestMs)}`}
                  </p>
                )}
              </div>
            )}
            <ol className={`flex flex-col gap-2 ${PHONE_PANEL}`}>
              {rows.map(({ player, score, rank }) => {
                const isMe = player.userId === userId;
                return (
                  <li
                    key={player.userId}
                    className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${isMe ? 'bg-bt-panel ring-2 ring-bt-gold' : 'bg-bt-night/60'}`}
                  >
                    <span
                      className={`flex size-8 shrink-0 items-center justify-center rounded-full font-oswald font-bold ${rank === 1 ? 'bg-bt-gold text-bt-night' : 'bg-bt-navy text-bt-mist'}`}
                    >
                      {rank}
                    </span>
                    <Avatar player={player} animals={game.settings.animals} className="-ml-1 w-8" />
                    <span className="min-w-0 flex-1 truncate">{player.displayName}</span>
                    <span className="font-oswald text-lg font-bold tabular-nums">{formatPoints(score)}</span>
                  </li>
                );
              })}
            </ol>
            <PhoneRoom game={game} userId={userId} />
            {game.status === 'completed' && (
              <PhoneAgain game={game} userId={userId} isPlayer={!!me} isOwner={isOwner} onChange={onChange} onRematch={onRematch} />
            )}
            {game.status === 'completed' && me && !isOwner && !game.rematch && (
              <button type="button" className={`${SMALL_BUTTON} self-center`} onClick={onLeave}>
                Leave
              </button>
            )}
          </div>
        )}

        {game.hostLine && game.status !== 'lobby' && (
          // On a short screen the open question needs the room; the TV shows the same line.
          <p
            className={`rounded-2xl border border-bt-line/30 bg-bt-night/70 px-4 py-2 text-center text-sm text-bt-mist italic backdrop-blur short:py-1.5 ${asking ? 'short:hidden' : ''}`}
          >
            {game.hostLine}
          </p>
        )}
        {isOwner && !game.paused && <OwnerControls game={game} onChange={onChange} canPause={false} className="justify-center" buttonClassName={SMALL_BUTTON} />}
      </main>
      {game.paused && (
        <PausedScreen game={game} onChange={onChange} canResume={!!me}>
          {me && <PhoneDiscard game={game} userId={userId} onChange={onChange} />}
          {isOwner && <OwnerControls game={game} onChange={onChange} canPause={false} className="justify-center" buttonClassName={SMALL_BUTTON} />}
        </PausedScreen>
      )}
    </div>
  );
};
