import type { SteamLibrarySummary } from '@/types/steam';
import { formatHoursNumber, formatPlaytime } from '@/utils/steamLibrary';

interface SteamStatsProps {
  summary: SteamLibrarySummary;
  topGameName?: string;
}

export const SteamStats = ({ summary, topGameName }: SteamStatsProps) => {
  const tiles = [
    { label: 'Last 2 weeks', value: summary.recentMinutes ? formatPlaytime(summary.recentMinutes) : '—' },
    { label: 'Completed', value: summary.completedCount.toLocaleString('en-US') },
    { label: 'Most played', value: topGameName ?? '—' }
  ];

  return (
    <section aria-label="Library stats" className="mb-12">
      <p className="text-2xl text-muted sm:text-3xl">
        <span className="font-semibold text-fg">{formatHoursNumber(summary.totalMinutes)} hours</span> across{' '}
        <span className="font-semibold text-fg">{summary.gameCount.toLocaleString('en-US')} games</span>
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tiles.map(tile => (
          <div
            key={tile.label}
            className="rounded-xl border border-line bg-surface px-4 py-3 last:col-span-2 sm:last:col-span-1"
          >
            <dt className="text-xs uppercase tracking-wide text-subtle">{tile.label}</dt>
            <dd className="mt-1 truncate font-oswald text-xl text-fg">{tile.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
