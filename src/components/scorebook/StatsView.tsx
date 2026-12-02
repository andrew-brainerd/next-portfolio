import Link from 'next/link';

import { getFrisbeeGolfStats } from '@/api/scorebook';
import { formatOverUnder } from '@/utils/frisbeeGolfLeaderboard';
import { BasketIcon, SECTION_TITLE_CLASS } from '@/components/scorebook/ScorebookUI';
import { PlayerAvatar } from '@/components/scorebook/PlayerAvatar';
import { SCOREBOOK_FRISBEE_GOLF_ROUTE } from 'constants/routes';

const formatNumber = (value: number | null, digits = 1): string => {
  if (value === null) return '—';
  return value.toFixed(digits);
};

interface StatTileProps {
  label: string;
  value: string;
  aside?: string;
  children?: React.ReactNode;
}

const StatTile = ({ label, value, aside, children }: StatTileProps) => (
  <div className="min-w-0 rounded-xl border border-line bg-surface p-4">
    <dt className="text-sm text-muted">{label}</dt>
    <dd className="m-0 mt-1 font-oswald text-3xl text-fg tabular-nums">
      {value}
      {aside && <span className="ml-2 text-base text-muted">{aside}</span>}
    </dd>
    {children}
  </div>
);

export const StatsView = async () => {
  const stats = await getFrisbeeGolfStats();

  if (!stats || stats.roundsPlayed === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-accent-soft text-link">
          <BasketIcon />
        </span>
        <h2 className="mt-4 font-oswald text-2xl text-fg">No finished rounds yet</h2>
        <p className="mx-auto mt-2 max-w-sm text-muted">Once you finish a round you’ll see your numbers here.</p>
      </section>
    );
  }

  const averageOverUnder =
    stats.averageOverUnder !== null && stats.averageOverUnder > 0
      ? `+${formatNumber(stats.averageOverUnder)}`
      : formatNumber(stats.averageOverUnder);

  return (
    <div className="space-y-8">
      <dl className="m-0 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Rounds played" value={String(stats.roundsPlayed)} />
        <StatTile label="Average score" value={formatNumber(stats.averageScore)} />
        <StatTile label="Average vs par" value={averageOverUnder} />
        <StatTile
          label="Best round"
          value={stats.bestRound ? String(stats.bestRound.total) : '—'}
          aside={stats.bestRound ? formatOverUnder(stats.bestRound.overUnder) : undefined}
        >
          {stats.bestRound && (
            <Link
              href={`${SCOREBOOK_FRISBEE_GOLF_ROUTE}/${stats.bestRound.roundId}`}
              className="block truncate text-sm text-link hover:underline"
            >
              {stats.bestRound.name}
            </Link>
          )}
        </StatTile>
      </dl>

      {stats.headToHead.length > 0 && (
        <section>
          <h2 className={SECTION_TITLE_CLASS}>Head-to-head</h2>
          <ul className="m-0 list-none divide-y divide-line rounded-xl border border-line bg-surface p-0">
            {stats.headToHead.map(entry => (
              <li key={entry.opponentUserId} className="flex items-center gap-3 p-3">
                <PlayerAvatar
                  userId={entry.opponentUserId}
                  displayName={entry.opponentName}
                  photoURL={entry.opponentPhotoURL}
                  size={32}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-fg">{entry.opponentName}</p>
                  <p className="text-xs text-subtle">
                    {entry.sharedRounds} {entry.sharedRounds === 1 ? 'round' : 'rounds'} together
                  </p>
                </div>
                <dl className="m-0 flex shrink-0 gap-4 text-center">
                  {[
                    { label: 'Won', value: entry.wins, tone: 'text-success' },
                    { label: 'Lost', value: entry.losses, tone: 'text-warning' },
                    { label: 'Tied', value: entry.ties, tone: 'text-fg' }
                  ].map(record => (
                    <div key={record.label} className="flex flex-col-reverse">
                      <dt className="text-xs text-subtle">{record.label}</dt>
                      <dd className={`m-0 font-oswald text-lg tabular-nums ${record.tone}`}>{record.value}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
