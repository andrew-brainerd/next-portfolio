import type { ZillowResearch } from '@/types/zillow';
import { sourceLabel } from '@/utils/zillow';

interface ResearchViewProps {
  research: ZillowResearch;
}

export const ResearchView = ({ research }: ResearchViewProps) => {
  const { report, researchedAt } = research;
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
      <p className="text-fg">{report.summary}</p>

      {report.sections.map(section => (
        <div key={section.topic}>
          <h3 className="mb-2 font-oswald text-lg text-fg">{section.topic}</h3>
          <ul className="space-y-3">
            {section.findings.map(finding => (
              <li key={finding.text} className="border-l-2 border-line pl-3">
                <p className="text-fg">{finding.text}</p>
                <p className="mt-1 text-xs text-muted">
                  {finding.sourceUrl.startsWith('https://') ? (
                    <a
                      href={finding.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link hover:underline"
                    >
                      {sourceLabel(finding.sourceUrl)}
                    </a>
                  ) : (
                    sourceLabel(finding.sourceUrl)
                  )}
                  {finding.confidence !== 'high' && ` · ${finding.confidence} confidence`}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {report.questionsToAsk.length > 0 && (
        <div>
          <h3 className="mb-2 font-oswald text-lg text-fg">Ask the landlord</h3>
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
    </section>
  );
};
