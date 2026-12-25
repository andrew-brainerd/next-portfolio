import { PencilIcon } from '@/components/brain-trust/PencilIcon';
import { PHONE_LABEL, SMALL_BUTTON } from '@/components/brain-trust/phoneStyles';

interface TopicSummaryProps {
  topics: string[];
  empty: string;
  onEdit: () => void;
  status?: (topic: string) => string | undefined;
}

// A player's topics to read; adding and changing them happens in TopicsView.
export const TopicSummary = ({ topics, empty, onEdit, status }: TopicSummaryProps) => (
  <div className="flex flex-col gap-2.5 text-left">
    <div className="flex min-h-11 items-center justify-between gap-2">
      <p className={PHONE_LABEL}>Your topics</p>
      {topics.length > 0 && (
        <button type="button" className={SMALL_BUTTON} onClick={onEdit}>
          Edit
        </button>
      )}
    </div>
    {topics.length > 0 ? (
      <ul className="flex flex-wrap gap-2">
        {topics.map(topic => {
          const note = status?.(topic);
          return (
            <li
              key={topic}
              className="flex max-w-full items-baseline gap-1.5 rounded-full bg-bt-teal px-3.5 py-1.5 text-bt-cream"
            >
              <span className="truncate">{topic}</span>
              {note === 'ready' ? (
                <span role="img" aria-label="ready" className="shrink-0 text-sm text-bt-gold">
                  ✓
                </span>
              ) : note === 'writing…' ? (
                <PencilIcon />
              ) : (
                note && <span className="shrink-0 text-sm">{note}</span>
              )}
            </li>
          );
        })}
      </ul>
    ) : (
      <>
        <p className="text-sm text-bt-mist">{empty}</p>
        <button type="button" className={SMALL_BUTTON} onClick={onEdit}>
          + Add topics
        </button>
      </>
    )}
  </div>
);
