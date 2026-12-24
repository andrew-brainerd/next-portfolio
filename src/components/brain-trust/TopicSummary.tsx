import { PHONE_LABEL, SMALL_BUTTON } from '@/components/brain-trust/phoneStyles';

interface TopicSummaryProps {
  topics: string[];
  empty: string;
  onEdit: () => void;
}

// A player's topics to read; adding and changing them happens in TopicsView.
export const TopicSummary = ({ topics, empty, onEdit }: TopicSummaryProps) => (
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
        {topics.map(topic => (
          <li key={topic} className="max-w-full truncate rounded-full bg-bt-teal px-3.5 py-1.5 text-bt-cream">
            {topic}
          </li>
        ))}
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
