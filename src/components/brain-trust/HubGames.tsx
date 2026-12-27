import Link from 'next/link';

import { brainTrustPlayRoute, brainTrustTvRoute } from '@/constants/routes';
import { formatPoints, standings } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

interface HubGamesProps {
  games: BrainTrustGame[];
  userId?: string;
}

const STATUS_LABEL: Record<BrainTrustGame['status'], string> = {
  lobby: 'In the lobby',
  intro: 'Playing',
  wager: 'Playing',
  reading: 'Playing',
  question: 'Playing',
  answer: 'Playing',
  reveal: 'Playing',
  scoreboard: 'Playing',
  completed: 'Finished'
};

export const HubGames = ({ games, userId }: HubGamesProps) => {
  if (!games.length) return <p className="text-muted">No games yet. Host one and invite the room.</p>;

  return (
    <ul className="flex flex-col gap-2">
      {games.map(game => {
        const rows = standings(game);
        const winner = rows[0];
        const mine = rows.find(r => r.player.userId === userId);
        const open = game.status !== 'completed';
        return (
          <li key={game.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4">
            <div className="min-w-0">
              <p className="font-semibold text-fg">
                {game.discarded ? 'Discarded' : STATUS_LABEL[game.status]} · <span className="font-mono">{game.joinCode}</span>
              </p>
              <p className="truncate text-sm text-muted">
                {game.players.map(p => p.displayName).join(', ') || 'No players yet'}
                {!open && !game.discarded && winner && ` · ${winner.player.displayName} won with ${formatPoints(winner.score)}`}
                {!open && !game.discarded && mine && ` · you were #${mine.rank}`}
              </p>
            </div>
            {open && (
              <div className="flex gap-3 text-sm">
                <Link href={brainTrustTvRoute(game.id)} className="text-link underline">
                  TV screen
                </Link>
                <Link href={brainTrustPlayRoute(game.joinCode)} className="text-link underline">
                  Phone controller
                </Link>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
};
