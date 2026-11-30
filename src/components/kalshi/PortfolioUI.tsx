import type { Tone } from '@/utils/kalshi';

export const toneClass = (tone: Tone = 'flat'): string =>
  tone === 'up' ? 'text-success' : tone === 'down' ? 'text-danger' : 'text-fg';

interface SummaryStat {
  label: string;
  value: string;
  tone?: Tone;
}

interface SummaryHeroProps {
  label: string;
  value: string;
  tone?: Tone;
  caption?: string;
  stats: SummaryStat[];
}

// Big headline number with a row of secondary stats, brokerage-style
export const SummaryHero = ({ label, value, tone, caption, stats }: SummaryHeroProps) => (
  <section className="mb-6">
    <p className="text-sm text-muted">{label}</p>
    <p className={`font-oswald text-5xl leading-tight tabular-nums sm:text-6xl ${toneClass(tone)}`}>{value}</p>
    {caption && <p className="mt-1 text-sm text-muted">{caption}</p>}
    <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 sm:flex sm:flex-wrap sm:gap-x-10">
      {stats.map(stat => (
        <div key={stat.label}>
          <dt className="text-xs text-muted">{stat.label}</dt>
          <dd className={`m-0 text-lg font-semibold tabular-nums ${toneClass(stat.tone)}`}>{stat.value}</dd>
        </div>
      ))}
    </dl>
  </section>
);

interface SectionTitleProps {
  children: React.ReactNode;
}

export const SectionTitle = ({ children }: SectionTitleProps) => (
  <h2 className="mb-3 font-oswald text-2xl text-fg">{children}</h2>
);

interface RowListProps {
  children: React.ReactNode;
}

export const RowList = ({ children }: RowListProps) => (
  <ul className="m-0 list-none divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface p-0">
    {children}
  </ul>
);

interface RowProps {
  href?: string | null;
  children: React.ReactNode;
}

const ROW = 'flex items-center gap-4 px-4 py-3';

// One list row; opens the market on Kalshi when there's a link
export const Row = ({ href, children }: RowProps) => (
  <li>
    {href ? (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${ROW} transition-colors hover:bg-surface-raised focus:outline-none focus-visible:bg-surface-raised`}
      >
        {children}
      </a>
    ) : (
      <div className={ROW}>{children}</div>
    )}
  </li>
);

interface SidePillProps {
  side: 'yes' | 'no' | 'void';
}

export const SidePill = ({ side }: SidePillProps) => (
  <span
    className={`inline-block rounded px-1.5 py-0.5 text-[0.7rem] leading-none font-semibold ${
      side === 'yes' ? 'bg-success/15 text-success' : side === 'no' ? 'bg-danger/15 text-danger' : 'bg-surface-raised text-muted'
    }`}
  >
    {side.toUpperCase()}
  </span>
);

interface PortfolioSkeletonProps {
  rows?: number;
  hero?: boolean;
}

export const PortfolioSkeleton = ({ rows = 5, hero = true }: PortfolioSkeletonProps) => (
  <div aria-busy="true" aria-label="Loading">
    {hero && (
      <div className="mb-6 space-y-3">
        <div className="h-4 w-24 animate-pulse rounded bg-surface-raised" />
        <div className="h-14 w-56 animate-pulse rounded bg-surface-raised" />
        <div className="h-10 w-full max-w-md animate-pulse rounded bg-surface-raised" />
      </div>
    )}
    <RowList>
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className={ROW}>
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/5 animate-pulse rounded bg-surface-raised" />
            <div className="h-3 w-2/5 animate-pulse rounded bg-surface-raised" />
          </div>
          <div className="h-5 w-16 animate-pulse rounded bg-surface-raised" />
        </li>
      ))}
    </RowList>
  </div>
);

interface EmptyStateProps {
  title: string;
  children?: React.ReactNode;
}

export const EmptyState = ({ title, children }: EmptyStateProps) => (
  <section className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
    <h2 className="font-oswald text-2xl text-fg">{title}</h2>
    {children && <div className="mx-auto mt-2 max-w-md text-muted">{children}</div>}
  </section>
);
