'use client';

import Link from 'next/link';
import { buttonClass } from '@/components/Button';

import { computeStandings, formatBuzzMs, medalForRank } from '@/utils/buzzed';
import { BUZZED_NEW_ROUTE, BUZZED_ROUTE, LOGIN_ROUTE } from '@/constants/routes';
import { DEFAULT_BUZZER_COLOR } from '@/constants/buzzed';
import type { BuzzedGame } from '@/types/buzzed';

interface GameResultsProps {
  game: BuzzedGame;
  currentUserId: string;
}

export const GameResults = ({ game, currentUserId }: GameResultsProps) => {
  const standings = computeStandings(game);
  const winners = standings.filter(s => s.rank === 1);
  const outright = winners.length === 1 ? winners[0] : undefined;

  const isGuest = game.players.some(p => p.userId === currentUserId && p.guest);
  const questionsPlayed = game.history.length;
  const totalBuzzes = game.history.reduce((sum, q) => sum + q.ringIns.length, 0);
  const fastest = game.history
    .flatMap(q => q.ringIns)
    .filter(r => r.grade === 'correct' && r.buzzMs > 0)
    .sort((a, b) => a.buzzMs - b.buzzMs)[0];
  const fastestName = game.players.find(p => p.userId === fastest?.userId)?.displayName;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-lg border border-line bg-surface p-8 text-center">
        {/* A display name can be a full email address — fixed height so it can't blow the card out. */}
        {outright ? (
          <>
            <p className="text-sm text-muted">Winner</p>
            <p className="no-scrollbar mt-1 max-h-28 overflow-y-auto overflow-x-hidden break-words text-3xl font-bold text-fg sm:text-4xl">
              🏆 {outright.displayName}
            </p>
            <p className="mt-2 text-muted">
              {outright.score} {outright.score === 1 ? 'point' : 'points'}
            </p>
          </>
        ) : (
          <>
            <p className="text-3xl font-bold text-fg">It’s a tie</p>
            <p className="no-scrollbar mt-2 max-h-28 overflow-y-auto overflow-x-hidden break-words text-muted">
              {winners.map(w => w.displayName).join(' · ')}
            </p>
          </>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Questions', value: String(questionsPlayed) },
          { label: 'Ring-ins', value: String(totalBuzzes) },
          { label: 'Fastest', value: fastest ? formatBuzzMs(fastest.buzzMs) : '—', sub: fastestName }
        ].map(stat => (
          <div
            key={stat.label}
            className="rounded-lg border border-line bg-surface p-4 text-center"
          >
            <p className="text-xl font-semibold text-fg">{stat.value}</p>
            <p className="text-xs text-subtle">{stat.label}</p>
            {stat.sub && <p className="truncate text-xs text-subtle">{stat.sub}</p>}
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-line bg-surface">
        <div className="border-b border-line px-4 py-2">
          <h2 className="text-sm font-medium text-muted">Final standings</h2>
        </div>
        <ul>
          {standings.map(row => (
            <li
              key={row.userId}
              className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0"
            >
              <span className="w-7 shrink-0 text-center text-sm text-subtle">
                {medalForRank(row.rank) || row.rank}
              </span>

              <span
                aria-hidden
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: row.color ?? DEFAULT_BUZZER_COLOR }}
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-fg">
                  {row.displayName}
                  {row.userId === currentUserId && (
                    <span className="ml-1.5 text-xs text-subtle">(you)</span>
                  )}
                </p>
                <p className="text-xs text-subtle">
                  {row.correct} correct · {row.ringIns} ring-ins · {formatBuzzMs(row.avgBuzzMs)} avg
                </p>
              </div>

              <span className="w-10 shrink-0 text-right text-xl font-semibold tabular-nums text-fg">
                {row.score}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex gap-3">
        <Link href={BUZZED_ROUTE} className={buttonClass('secondary', 'md', 'flex-1')}>
          Back to games
        </Link>
        {isGuest ? (
          <Link
            href={`${LOGIN_ROUTE}?from=${encodeURIComponent(BUZZED_NEW_ROUTE)}`}
            className={buttonClass('primary', 'md', 'flex-1')}
          >
            Sign in to host
          </Link>
        ) : (
          <Link href={BUZZED_NEW_ROUTE} className={buttonClass('primary', 'md', 'flex-1')}>
            New game
          </Link>
        )}
      </div>
    </div>
  );
};
