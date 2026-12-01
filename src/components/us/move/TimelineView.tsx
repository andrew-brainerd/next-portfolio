import { ItemRow } from '@/components/us/move/ItemRow';
import type { MoveCategory, MoveItem, MoveMember, TimelineBucket } from '@/types/move';
import { formatMoney, budgetOf, groupTimeline } from '@/utils/move';

interface TimelineViewProps {
  categories: MoveCategory[];
  items: MoveItem[];
  members: MoveMember[];
  today: string;
  pendingIds: Set<string>;
  onToggle: (item: MoveItem) => void;
  onOpen: (item: MoveItem) => void;
}

const BUCKET_TITLE: Record<TimelineBucket, string> = {
  overdue: 'Overdue',
  thisWeek: 'This week',
  later: 'Coming up',
  undated: 'No date yet',
  done: 'Done'
};

const BUCKET_ACCENT: Partial<Record<TimelineBucket, string>> = {
  overdue: 'text-danger',
  thisWeek: 'text-warning'
};

export const TimelineView = ({ categories, items, members, today, pendingIds, onToggle, onOpen }: TimelineViewProps) => {
  const groups = groupTimeline(items, today);

  if (groups.length === 0) {
    return <p className="py-16 text-center text-muted">Nothing on the list yet.</p>;
  }

  return (
    <div className="space-y-8">
      {groups.map(group => {
        const estimate = budgetOf(group.items).remaining;
        return (
          <section key={group.bucket}>
            <header className="mb-2 flex items-baseline gap-3 border-b border-line pb-2">
              <h2 className={`font-oswald text-2xl ${BUCKET_ACCENT[group.bucket] ?? 'text-fg'}`}>
                {BUCKET_TITLE[group.bucket]}
              </h2>
              <span className="text-sm text-subtle">{group.items.length}</span>
              {group.bucket !== 'done' && estimate > 0 && (
                <span className="ml-auto text-sm text-subtle">{formatMoney(estimate)} to spend</span>
              )}
            </header>
            <ul className="m-0 grid list-none gap-x-4 p-0 lg:grid-cols-2">
              {group.items.map(item => (
                <ItemRow
                  key={item.id}
                  item={item}
                  today={today}
                  category={categories.find(category => category.id === item.categoryId)}
                  owner={members.find(member => member.userId === item.ownerUserId)}
                  pending={pendingIds.has(item.id)}
                  onToggle={() => onToggle(item)}
                  onOpen={() => onOpen(item)}
                />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
};
