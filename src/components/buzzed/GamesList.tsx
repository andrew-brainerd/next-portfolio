'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { joinBuzzedGameByCode } from '@/api/buzzed';
import { Button, buttonClass } from '@/components/Button';
import { BUZZED_NEW_ROUTE, BUZZED_ROUTE, buzzedGameRoute, buzzedResultsRoute } from '@/constants/routes';
import { BUZZED_PLAYER_COLORS, BUZZED_TARGET_LABELS, DEFAULT_BUZZER_COLOR } from '@/constants/buzzed';
import { ColorPicker } from '@/components/buzzed/ColorPicker';
import { winnerSummary, youTubeThumbnail } from '@/utils/buzzed';
import { guestDisplayName } from '@/utils/buzzedGuest';
import type { BuzzedGame } from '@/types/buzzed';

const JOIN_CODE_LENGTH = 5;
const MAX_DOTS = 6;

interface GamesListProps {
  games: BuzzedGame[];
}

const BuzzerIcon = ({ className = 'h-8 w-8' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden className={className}>
    <path d="M5 18h14M7 18v-3a5 5 0 0 1 10 0v3" strokeLinejoin="round" />
    <path d="M12 4v2M5.6 6.6l1.4 1.4M18.4 6.6 17 8" strokeLinecap="round" />
  </svg>
);

const StatusPill = ({ game }: { game: BuzzedGame }) => {
  if (game.status === 'active') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-on-accent">
        <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
        {game.pausedAt ? 'Paused' : 'Live'}
      </span>
    );
  }
  if (game.status === 'lobby') {
    return (
      <span className="rounded-full bg-surface-raised px-2 py-0.5 font-mono text-xs font-semibold tracking-widest text-fg">
        {game.joinCode}
      </span>
    );
  }
  return <span className="rounded-full bg-surface-raised px-2 py-0.5 text-xs text-muted">Finished</span>;
};

const PlayerDots = ({ game }: { game: BuzzedGame }) => (
  <span className="flex">
    {game.players.slice(0, MAX_DOTS).map(player => (
      <span
        key={player.userId}
        aria-hidden
        className="-ml-1 h-4 w-4 rounded-full ring-2 ring-surface first:ml-0"
        style={{ backgroundColor: player.color ?? DEFAULT_BUZZER_COLOR }}
      />
    ))}
  </span>
);

const gameSubtitle = (game: BuzzedGame) => {
  const players = `${game.players.length} ${game.players.length === 1 ? 'player' : 'players'}`;
  if (game.status === 'completed') {
    const winner = winnerSummary(game);
    return winner ? `${players} · ${winner}` : players;
  }
  if (game.status === 'lobby') return `${players} · waiting to start`;
  return `${players} · ${BUZZED_TARGET_LABELS[game.target]}`;
};

const GameCard = ({ game }: { game: BuzzedGame }) => (
  <li>
    <Link
      href={game.status === 'completed' ? buzzedResultsRoute(game.id) : buzzedGameRoute(game.id)}
      className="group block overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-fg/30"
    >
      <div className="relative aspect-video bg-accent-soft">
        {game.videoId ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={youTubeThumbnail(game.videoId)}
            alt=""
            className={`h-full w-full object-cover ${game.status === 'completed' ? 'opacity-70' : ''}`}
          />
        ) : (
          <span className="flex h-full items-center justify-center text-link">
            <BuzzerIcon className="h-10 w-10" />
          </span>
        )}
        <span className="absolute top-2 left-2">
          <StatusPill game={game} />
        </span>
      </div>
      <div className="flex items-center gap-3 p-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-oswald text-lg text-fg group-hover:text-link">{game.name}</p>
          <p className="truncate text-xs text-subtle">{gameSubtitle(game)}</p>
        </div>
        <PlayerDots game={game} />
      </div>
    </Link>
  </li>
);

const GameGrid = ({ title, games }: { title: string; games: BuzzedGame[] }) => (
  <section>
    <h2 className="mb-3 font-oswald text-xl text-fg">{title}</h2>
    <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
      {games.map(game => (
        <GameCard key={game.id} game={game} />
      ))}
    </ul>
  </section>
);

export const GamesList = ({ games }: GamesListProps) => {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [color, setColor] = useState<string>(BUZZED_PLAYER_COLORS[0]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const live = games.filter(g => g.status !== 'completed');
  const done = games.filter(g => g.status === 'completed');

  const onJoin = async () => {
    setPending(true);
    setError(null);
    try {
      const game = await joinBuzzedGameByCode(code.trim().toUpperCase(), color, await guestDisplayName());
      router.push(`${BUZZED_ROUTE}/${game.id}`);
    } catch {
      setError('No game with that code.');
      setPending(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-oswald text-4xl text-fg sm:text-5xl">Buzzed</h1>
          <p className="mt-1 text-muted">Ring in first. Name the anime.</p>
        </div>
        <Link href={BUZZED_NEW_ROUTE} className={buttonClass('primary')}>
          New game
        </Link>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_18rem] lg:items-start">
        <div className="min-w-0 space-y-8">
          {games.length === 0 ? (
            <section className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-accent-soft text-link">
                <BuzzerIcon />
              </span>
              <h2 className="mt-4 font-oswald text-2xl text-fg">No games yet</h2>
              <p className="mx-auto mt-2 mb-6 max-w-sm text-muted">
                Host one and share the code, or join a friend’s game with theirs.
              </p>
              <Link href={BUZZED_NEW_ROUTE} className={buttonClass('primary')}>
                Host a game
              </Link>
            </section>
          ) : (
            <>
              {live.length > 0 && <GameGrid title="Now playing" games={live} />}
              {done.length > 0 && <GameGrid title="Finished" games={done} />}
            </>
          )}
        </div>

        <form
          className="space-y-4 rounded-xl border border-line bg-surface p-4 lg:sticky lg:top-4"
          onSubmit={e => {
            e.preventDefault();
            onJoin();
          }}
        >
          <div>
            <h2 className="font-oswald text-lg text-fg">Join with a code</h2>
            <p className="text-sm text-muted">Ask the host for their five-letter code.</p>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={code}
              maxLength={JOIN_CODE_LENGTH}
              onChange={e => setCode(e.target.value.toUpperCase())}
              placeholder="ABCDE"
              aria-label="Join code"
              autoCapitalize="characters"
              autoComplete="off"
              className="min-w-0 flex-1 rounded-lg border border-line bg-surface-raised px-3 py-2 font-mono text-base tracking-widest text-fg uppercase placeholder:text-subtle focus:border-focus focus:outline-none"
            />
            <Button type="submit" disabled={pending || code.trim().length < JOIN_CODE_LENGTH}>
              {pending ? 'Joining…' : 'Join'}
            </Button>
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <div>
            <p className="mb-2 text-xs text-subtle">Your buzzer colour</p>
            <ColorPicker value={color} onChange={setColor} />
          </div>
        </form>
      </div>
    </div>
  );
};
