'use client';

import { computeStandings, formatBuzzMs, medalForRank } from '@/utils/buzzed';
import { DEFAULT_BUZZER_COLOR } from '@/constants/buzzed';
import type { BuzzedGame } from '@/types/buzzed';

interface ScoreboardProps {
  game: BuzzedGame;
  currentUserId: string;
  final?: boolean;
}

export const Scoreboard = ({ game, currentUserId, final = false }: ScoreboardProps) => {
  const standings = computeStandings(game);
  const rangIn = new Set(game.currentQuestion?.ringIns.map(r => r.userId) ?? []);

  return (
    <div className="rounded-lg border border-line bg-surface">
      <div className="border-b border-line px-4 py-2">
        <h2 className="text-sm font-medium text-muted">{final ? 'Final standings' : 'Scoreboard'}</h2>
      </div>
      <ul>
        {standings.map(row => {
          const isMe = row.userId === currentUserId;
          const isRungIn = rangIn.has(row.userId);

          return (
            <li
              key={row.userId}
              className={`flex items-center gap-3 border-b border-line px-4 py-2.5 last:border-b-0 ${
                isRungIn ? 'bg-accent-soft' : ''
              }`}
            >
              <span className="w-6 shrink-0 text-sm text-subtle">
                {final && medalForRank(row.rank) ? medalForRank(row.rank) : row.rank}
              </span>

              <span
                aria-hidden
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: row.color ?? DEFAULT_BUZZER_COLOR }}
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-fg">
                  {row.displayName}
                  {isMe && <span className="ml-1.5 text-xs text-subtle">(you)</span>}
                </p>
                <p className="text-xs text-subtle">
                  {row.correct} correct · {row.ringIns} ring-ins · {formatBuzzMs(row.avgBuzzMs)} avg
                </p>
              </div>

              {isRungIn && <span className="text-xs font-medium text-link">rang in</span>}
              <span className="w-10 shrink-0 text-right text-lg font-semibold tabular-nums text-fg">
                {row.score}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
