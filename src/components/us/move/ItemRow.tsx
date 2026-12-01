import { UserAvatar } from '@/components/UserAvatar';
import type { MoveCategory, MoveItem, MoveMember } from '@/types/move';
import { dueLabel, formatMoney, timelineBucketOf } from '@/utils/move';
import {
  CalendarIcon,
  CategoryDot,
  LinkIcon,
  NoteIcon,
  PriorityFlag,
  RoundCheckbox
} from '@/components/us/move/MoveUI';

interface ItemRowProps {
  item: MoveItem;
  today: string;
  owner?: MoveMember;
  // Shown in views that mix categories
  category?: MoveCategory;
  pending: boolean;
  onToggle: () => void;
  onOpen: () => void;
}

export const ItemRow = ({ item, today, owner, category, pending, onToggle, onOpen }: ItemRowProps) => {
  const bucket = timelineBucketOf(item, today);
  const dueClass =
    bucket === 'overdue' ? 'text-danger' : bucket === 'thisWeek' ? 'text-warning' : 'text-subtle';
  const cost = item.actual ?? item.estimate;

  return (
    <li
      className={`group flex cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-raised ${pending ? 'opacity-60' : ''}`}
      onClick={onOpen}
    >
      <span className="pt-0.5">
        <RoundCheckbox
          checked={item.done}
          label={item.done ? `Mark “${item.title}” not done` : `Mark “${item.title}” done`}
          onChange={onToggle}
          disabled={pending}
        />
      </span>
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={event => {
            event.stopPropagation();
            onOpen();
          }}
          className={`block w-full cursor-pointer truncate text-left text-sm font-medium focus:outline-none focus-visible:underline ${
            item.done ? 'text-subtle line-through' : 'text-fg'
          }`}
        >
          {item.title}
        </button>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-subtle">
          {category && (
            <span className="inline-flex items-center gap-1.5">
              <CategoryDot color={category.color} className="h-2 w-2" />
              {category.name}
            </span>
          )}
          {item.dueDate && !item.done && (
            <span className={`inline-flex items-center gap-1 ${dueClass}`}>
              <CalendarIcon className="h-3 w-3" />
              {dueLabel(item.dueDate, today)}
            </span>
          )}
          {cost != null && (
            <span className={item.actual != null ? 'text-muted' : ''}>
              {formatMoney(cost)}
              {item.actual == null && ' est.'}
            </span>
          )}
          <PriorityFlag priority={item.priority} />
          {item.link && <LinkIcon className="h-3 w-3" />}
          {item.notes && <NoteIcon className="h-3 w-3" />}
        </div>
      </div>
      {owner && (
        <UserAvatar
          photoURL={owner.photoURL}
          displayName={owner.displayName}
          size={24}
          className="mt-0.5 shrink-0"
        />
      )}
    </li>
  );
};
