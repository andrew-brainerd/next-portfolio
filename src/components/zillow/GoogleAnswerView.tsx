import type { GoogleAnswer } from '@/types/zillow';

interface GoogleAnswerViewProps {
  answer: GoogleAnswer;
}

// Google's terms: the text and suggestions are shown as sent, with nothing added between them and their links
// left untracked. The suggestion markup is sandboxed because it comes from outside.
export const GoogleAnswerView = ({ answer }: GoogleAnswerViewProps) => (
  <div className="space-y-5">
    <p className="whitespace-pre-line text-fg">{answer.text}</p>
    {answer.searchSuggestions.map((html, index) => (
      <iframe
        key={index}
        title="Google Search suggestions"
        sandbox="allow-popups allow-popups-to-escape-sandbox"
        srcDoc={`<base target="_blank">${html}`}
        className="h-16 w-full border-0"
      />
    ))}
    {answer.sources.length > 0 && (
      <section>
        <h3 className="font-oswald text-lg text-fg">Sources</h3>
        <ul className="mt-2 space-y-1 text-sm">
          {answer.sources.map(source => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-link hover:underline">
                {source.title}
              </a>
            </li>
          ))}
        </ul>
      </section>
    )}
  </div>
);
