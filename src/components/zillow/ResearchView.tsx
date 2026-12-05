import type { ResearchReport, ZillowResearch } from '@/types/zillow';
import { SourceLink } from '@/components/zillow/SourceLink';

interface ResearchViewProps {
  research: ZillowResearch;
}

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
  const { report, researchedAt } = research;
  return (
    <section className="space-y-6">
      <header>
        <h2 className="font-oswald text-2xl text-fg">Research</h2>
        <p className="text-sm text-muted">
          AI-generated from the listing and public records on{' '}
          {new Date(researchedAt).toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: 'America/Chicago' })}.
          Check the sources.
        </p>
      </header>
      <FullReport report={report} />
    </section>
  );
};
