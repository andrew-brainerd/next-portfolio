'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Button from '@mui/material/Button';

import { joinBuzzedGameByCode } from '@/api/buzzed';
import { BUZZED_NEW_ROUTE, BUZZED_ROUTE, buzzedGameRoute, buzzedResultsRoute } from '@/constants/routes';
import { BUZZED_PLAYER_COLORS, BUZZED_TARGET_LABELS } from '@/constants/buzzed';
import { ColorPicker } from '@/components/buzzed/ColorPicker';
import type { BuzzedGame } from '@/types/buzzed';

const JOIN_CODE_LENGTH = 5;

interface GamesListProps {
  games: BuzzedGame[];
}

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
      const game = await joinBuzzedGameByCode(code.trim().toUpperCase(), color);
      router.push(`${BUZZED_ROUTE}/${game.id}`);
    } catch {
      setError('No game with that code.');
      setPending(false);
    }
  };

  const renderGame = (game: BuzzedGame) => (
    <li key={game.id}>
      <Link
        href={game.status === 'completed' ? buzzedResultsRoute(game.id) : buzzedGameRoute(game.id)}
        className="flex items-center gap-3 border-b border-line px-4 py-3 transition-colors hover:bg-surface-raised"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-fg">{game.name}</p>
          <p className="text-xs text-subtle">
            {game.players.length} {game.players.length === 1 ? 'player' : 'players'} ·{' '}
            {BUZZED_TARGET_LABELS[game.target]}
          </p>
        </div>
        <span className="shrink-0 text-xs text-subtle">
          {game.status === 'lobby' ? game.joinCode : game.status}
        </span>
      </Link>
    </li>
  );

  return (
    <div className="space-y-6">
      <div className="space-y-3 rounded-lg border border-line bg-surface p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={code}
            maxLength={JOIN_CODE_LENGTH}
            onChange={e => setCode(e.target.value.toUpperCase())}
            placeholder="Join code"
            className="w-32 shrink-0 rounded-md border border-line bg-surface px-3 py-2 font-mono text-base tracking-widest text-fg uppercase placeholder:font-sans placeholder:tracking-normal placeholder:text-subtle focus:border-focus focus:outline-none"
          />
          <Button
            variant="contained"
            disabled={pending || code.trim().length < JOIN_CODE_LENGTH}
            onClick={onJoin}
          >
            Join
          </Button>
        </div>

        <div>
          <p className="mb-2 text-xs text-subtle">Your buzzer colour</p>
          <ColorPicker value={color} onChange={setColor} />
        </div>
      </div>

      <Button fullWidth variant="outlined" href={BUZZED_NEW_ROUTE}>
        Start a new game
      </Button>

      {error && <p className="text-sm text-danger">{error}</p>}

      {games.length === 0 ? (
        <p className="py-12 text-center text-sm text-subtle">
          No games yet. Start one, or join with a code.
        </p>
      ) : (
        <>
          {live.length > 0 && (
            <ul className="overflow-hidden rounded-lg border border-line bg-surface">
              {live.map(renderGame)}
            </ul>
          )}
          {done.length > 0 && (
            <div>
              <h2 className="mb-2 text-sm font-medium text-muted">Finished</h2>
              <ul className="overflow-hidden rounded-lg border border-line bg-surface">
                {done.map(renderGame)}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
};
