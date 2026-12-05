import { sourceLabel } from '@/utils/zillow';

interface SourceLinkProps {
  source: string;
}

export const SourceLink = ({ source }: SourceLinkProps) =>
  source.startsWith('https://') ? (
    <a href={source} target="_blank" rel="noopener noreferrer" className="text-link hover:underline">
      {sourceLabel(source)}
    </a>
  ) : (
    <>{sourceLabel(source)}</>
  );

interface SourceListProps {
  sources: string[];
}

export const SourceList = ({ sources }: SourceListProps) =>
  sources.length > 0 && (
    <span className="text-xs text-muted">
      {sources.map((source, i) => (
        <span key={source}>
          {i > 0 && ' · '}
          <SourceLink source={source} />
        </span>
      ))}
    </span>
  );
