import type { ResearchHighlight, ResearchHighlights, ResearchReport, ZillowResearch } from '@/types/zillow';
import { sourceLabel } from '@/utils/zillow';

interface ResearchViewProps {
  research: ZillowResearch;
}

interface SourceLinkProps {
  source: string;
}

const SourceLink = ({ source }: SourceLinkProps) =>
  source.startsWith('https://') ? (
    <a href={source} target="_blank" rel="noopener noreferrer" className="text-link hover:underline">
      {sourceLabel(source)}
    </a>
  ) : (
    <>{sourceLabel(source)}</>
  );

const TONES: Record<ResearchHighlight['tone'], { label: string; className: string }> = {
  concern: { label: 'Concern', className: 'bg-danger/10 text-danger' },
  watch: { label: 'Check', className: 'bg-warning/10 text-warning' },
  good: { label: 'Good', className: 'bg-success/15 text-success' }
};

interface HighlightsProps {
  highlights: ResearchHighlights;
}

const Highlights = ({ highlights }: HighlightsProps) => (
  <div className="space-y-5">
    <p className="text-lg text-fg">{highlights.verdict}</p>
    <ul className="space-y-3">
      {highlights.points.map(point => (
        <li key={point.text} className="flex items-start gap-3">
          <span
            className={`mt-0.5 w-20 shrink-0 rounded-full px-2 py-0.5 text-center text-xs font-semibold ${TONES[point.tone].className}`}
          >
            {TONES[point.tone].label}
          </span>
          <div className="min-w-0">
            <p className="text-fg">{point.text}</p>
            <p className="mt-0.5 text-xs text-muted">
              {point.sources.map((source, i) => (
                <span key={source}>
                  {i > 0 && ' · '}
                  <SourceLink source={source} />
                </span>
              ))}
            </p>
          </div>
        </li>
      ))}
    </ul>
    {highlights.questions.length > 0 && (
      <div>
        <h3 className="mb-2 font-oswald text-lg text-fg">Ask the landlord</h3>
        <ul className="list-disc space-y-1 pl-5 text-fg">
          {highlights.questions.map(question => (
            <li key={question}>{question}</li>
          ))}
        </ul>
      </div>
    )}
  </div>
);

interface FullReportProps {
  report: ResearchReport;
}

const FullReport = ({ report }: FullReportProps) => (
  <div className="space-y-6">
    <p className="text-fg">{report.summary}</p>

    {report.sections.map(section => (
      <div key={section.topic}>
        <h3 className="mb-2 font-oswald text-lg text-fg">{section.topic}</h3>
        <ul className="space-y-3">
          {section.findings.map(finding => (
            <li key={finding.text} className="border-l-2 border-line pl-3">
              <p className="text-fg">{finding.text}</p>
              <p className="mt-1 text-xs text-muted">
                <SourceLink source={finding.sourceUrl} />
                {finding.confidence !== 'high' && ` · ${finding.confidence} confidence`}
              </p>
            </li>
          ))}
        </ul>
      </div>
    ))}

    {report.questionsToAsk.length > 0 && (
      <div>
        <h3 className="mb-2 font-oswald text-lg text-fg">Questions for the landlord</h3>
        <ul className="list-disc space-y-1 pl-5 text-fg">
          {report.questionsToAsk.map(question => (
            <li key={question}>{question}</li>
          ))}
        </ul>
      </div>
    )}

    {report.notFound.length > 0 && (
      <div>
        <h3 className="mb-2 font-oswald text-lg text-fg">Not found</h3>
        <ul className="list-disc space-y-1 pl-5 text-muted">
          {report.notFound.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    )}
  </div>
);

export const ResearchView = ({ research }: ResearchViewProps) => {
  const { report, highlights, researchedAt } = research;
  const findingCount = report.sections.reduce((count, section) => count + section.findings.length, 0);
  return (
    <section className="space-y-6 rounded-xl border border-line bg-surface p-5">
      <header>
        <h2 className="font-oswald text-2xl text-fg">Research</h2>
        <p className="text-sm text-muted">
          AI-generated from the listing and public records on{' '}
          {new Date(researchedAt).toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: 'America/Chicago' })}.
          Check the sources.
        </p>
      </header>

      {highlights ? (
        <>
          <Highlights highlights={highlights} />
          <details className="group border-t border-line pt-4">
            <summary className="cursor-pointer list-none text-sm font-semibold text-link hover:underline [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">Show full research ({findingCount} findings)</span>
              <span className="hidden group-open:inline">Hide full research</span>
            </summary>
            <div className="mt-4">
              <FullReport report={report} />
            </div>
          </details>
        </>
      ) : (
        <FullReport report={report} />
      )}
    </section>
  );
};
