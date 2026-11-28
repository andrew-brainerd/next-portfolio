import Link from 'next/link';

import { getFrisbeeGolfStats } from '@/api/scorebook';
import { formatOverUnder } from '@/utils/frisbeeGolfLeaderboard';
import { PlayerAvatar } from '@/components/scorebook/PlayerAvatar';
import { SCOREBOOK_FRISBEE_GOLF_ROUTE } from 'constants/routes';

const formatNumber = (value: number | null, digits = 1): string => {
  if (value === null) return '—';
  return value.toFixed(digits);
};

export const StatsView = async () => {
  const stats = await getFrisbeeGolfStats();

  if (!stats || stats.roundsPlayed === 0) {
    return (
      <p className="text-muted">
        No completed rounds yet. Once you finish a round you&apos;ll see your numbers here.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-line bg-surface p-4">
          <div className="text-xs uppercase tracking-wider text-muted">Rounds played</div>
          <div className="text-2xl text-fg font-mono mt-1">{stats.roundsPlayed}</div>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4">
          <div className="text-xs uppercase tracking-wider text-muted">Avg score</div>
          <div className="text-2xl text-fg font-mono mt-1">{formatNumber(stats.averageScore)}</div>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4">
          <div className="text-xs uppercase tracking-wider text-muted">Avg +/-</div>
          <div className="text-2xl text-fg font-mono mt-1">
            {stats.averageOverUnder === null
              ? '—'
              : stats.averageOverUnder > 0
                ? `+${formatNumber(stats.averageOverUnder)}`
                : formatNumber(stats.averageOverUnder)}
          </div>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4">
          <div className="text-xs uppercase tracking-wider text-muted">Best round</div>
          {stats.bestRound ? (
            <Link
              href={`${SCOREBOOK_FRISBEE_GOLF_ROUTE}/${stats.bestRound.roundId}`}
              className="block mt-1 hover:opacity-80"
            >
              <div className="text-2xl text-fg font-mono">
                {stats.bestRound.total}{' '}
                <span className="text-base text-muted">
                  ({formatOverUnder(stats.bestRound.overUnder)})
                </span>
              </div>
              <div className="text-xs text-muted truncate">{stats.bestRound.name}</div>
            </Link>
          ) : (
            <div className="text-2xl text-subtle font-mono mt-1">—</div>
          )}
        </div>
      </section>

      {stats.headToHead.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold text-fg mb-3">Head-to-head</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm border-collapse">
              <thead>
                <tr className="bg-surface text-muted">
                  <th className="px-3 py-2 text-left font-medium border border-line">Opponent</th>
                  <th className="px-3 py-2 text-center font-medium border border-line">Rounds</th>
                  <th className="px-3 py-2 text-center font-medium border border-line">Wins</th>
                  <th className="px-3 py-2 text-center font-medium border border-line">Losses</th>
                  <th className="px-3 py-2 text-center font-medium border border-line">Ties</th>
                </tr>
              </thead>
              <tbody>
                {stats.headToHead.map(entry => (
                  <tr key={entry.opponentUserId} className="text-fg">
                    <td className="px-3 py-2 border border-line">
                      <span className="flex items-center gap-2">
                        <PlayerAvatar
                          userId={entry.opponentUserId}
                          displayName={entry.opponentName}
                          photoURL={entry.opponentPhotoURL}
                          size={20}
                        />
                        {entry.opponentName}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-center border border-line font-mono">
                      {entry.sharedRounds}
                    </td>
                    <td className="px-3 py-2 text-center border border-line font-mono text-success">
                      {entry.wins}
                    </td>
                    <td className="px-3 py-2 text-center border border-line font-mono text-warning">
                      {entry.losses}
                    </td>
                    <td className="px-3 py-2 text-center border border-line font-mono">{entry.ties}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
