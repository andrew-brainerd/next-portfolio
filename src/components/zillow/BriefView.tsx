import type { BriefPoint, BriefTier, MustHave, ZillowBrief, ZillowProperty } from '@/types/zillow';
import { SourceList } from '@/components/zillow/SourceLink';
import { BRIEF_NICE_TO_HAVES, describeSpace, mustHaves } from '@/utils/zillow';

interface BriefViewProps {
  property: ZillowProperty;
  brief: ZillowBrief;
}

const STATUS: Record<MustHave['status'], { symbol: string; className: string }> = {
  ok: { symbol: '✓', className: 'bg-success/15 text-success' },
  flag: { symbol: '✕', className: 'bg-danger/10 text-danger' },
  unknown: { symbol: '?', className: 'bg-warning/10 text-warning' }
};

const TIERS: Record<BriefTier, { label: string; className: string }> = {
  great: { label: 'Great', className: 'bg-success/15 text-success' },
  good: { label: 'Yes', className: 'bg-accent-soft text-link' },
  no: { label: 'No', className: 'bg-surface-raised text-muted' },
  unclear: { label: 'Unclear', className: 'bg-warning/10 text-warning' }
};

interface PointListProps {
  title: string;
  points: BriefPoint[];
  className: string;
}

const PointList = ({ title, points, className }: PointListProps) =>
  points.length > 0 && (
    <div>
      <h3 className={`mb-2 font-semibold ${className}`}>{title}</h3>
      <ul className="space-y-2">
        {points.map(point => (
          <li key={point.text}>
            <p className="text-fg">{point.text}</p>
            <SourceList sources={point.sources} />
          </li>
        ))}
      </ul>
    </div>
  );

export const BriefView = ({ property, brief }: BriefViewProps) => {
  const space = describeSpace(brief.space);
  return (
    <section className="space-y-6 rounded-xl border border-line bg-surface p-5">
      <header>
        <h2 className="font-oswald text-2xl text-fg">Brief</h2>
        <p className="text-sm text-muted">AI summary of the listing and research. Check the sources.</p>
      </header>

      <p className="text-lg text-fg">{brief.verdict}</p>

      <div>
        <h3 className="mb-2 font-oswald text-lg text-fg">Must-haves</h3>
        <ul className="space-y-2">
          {mustHaves(property, brief).map(check => (
            <li key={check.label} className="flex items-start gap-3 rounded-lg bg-surface-raised px-3 py-2">
              <span
                aria-label={check.status}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold ${STATUS[check.status].className}`}
              >
                {STATUS[check.status].symbol}
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-fg">{check.label}</p>
                <p className="text-sm text-muted">{check.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="mb-2 font-oswald text-lg text-fg">Nice-to-haves</h3>
        <ul className="divide-y divide-line">
          {BRIEF_NICE_TO_HAVES.map(({ key, label }) => {
            const row = brief[key];
            return (
              <li key={key} className="grid grid-cols-[6rem_4.5rem_1fr] items-start gap-3 py-2">
                <span className="font-medium text-fg">{label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-center text-xs font-semibold ${TIERS[row.tier].className}`}
                >
                  {TIERS[row.tier].label}
                </span>
                <span className="min-w-0">
                  <span className="text-fg">{row.text}</span> <SourceList sources={row.sources} />
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {space.headline && (
        <div>
          <h3 className="mb-2 font-oswald text-lg text-fg">Space</h3>
          <p className="text-xl font-bold text-fg">{space.headline}</p>
          {space.parts.map(part => (
            <p key={part} className="text-sm text-fg">
              {part}
            </p>
          ))}
          {brief.space.text && (
            <p className="mt-1 text-sm text-muted">
              {brief.space.text} <SourceList sources={brief.space.sources} />
            </p>
          )}
        </div>
      )}

      {(brief.pros.length > 0 || brief.cons.length > 0) && (
        <div className="grid gap-6 sm:grid-cols-2">
          <PointList title="Best things" points={brief.pros} className="text-success" />
          <PointList title="Watch out for" points={brief.cons} className="text-danger" />
        </div>
      )}

      {brief.questions.length > 0 && (
        <div>
          <h3 className="mb-2 font-oswald text-lg text-fg">Ask the landlord</h3>
          <ul className="list-disc space-y-1 pl-5 text-fg">
            {brief.questions.map(question => (
              <li key={question}>{question}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
