'use client';

import { useState } from 'react';

import { UserAvatar } from '@/components/UserAvatar';
import { MOVE_PRIORITY_LABELS } from '@/constants/move';
import {
  CategoryDot,
  CheckIcon,
  ChevronIcon,
  PlusIcon,
  TruckIcon,
  categoryTint
} from '@/components/us/move/MoveUI';
import { ItemRow } from '@/components/us/move/ItemRow';
import type { MoveCategory, MoveItem, MoveMember } from '@/types/move';
import { dueLabel, formatLongDate, formatMoney, itemsByDate, monthGrid, shiftMonth } from '@/utils/move';

interface CalendarViewProps {
  categories: MoveCategory[];
  items: MoveItem[];
  members: MoveMember[];
  today: string;
  moveDate?: string;
  pendingIds: Set<string>;
  onToggle: (item: MoveItem) => void;
  onOpen: (item: MoveItem) => void;
  onAddOn: (date: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MAX_CHIPS = 3;

interface PreviewProps {
  item: MoveItem;
  category?: MoveCategory;
  owner?: MoveMember;
  today: string;
  alignRight: boolean;
  above: boolean;
}

// Shown on hover or keyboard focus of a chip; pure CSS so it never lags the pointer
const ItemPreview = ({ item, category, owner, today, alignRight, above }: PreviewProps) => (
  <div
    role="tooltip"
    className={`pointer-events-none invisible absolute z-30 w-64 rounded-xl border border-line bg-surface-raised p-3 text-left opacity-0 shadow-xl transition-opacity duration-150 group-focus-within/chip:visible group-focus-within/chip:opacity-100 group-hover/chip:visible group-hover/chip:opacity-100 ${
      alignRight ? 'right-0' : 'left-0'
    } ${above ? 'bottom-full mb-1.5' : 'top-full mt-1.5'}`}
  >
    {category && (
      <p className="flex items-center gap-1.5 text-xs text-subtle">
        <CategoryDot color={category.color} className="h-2 w-2" />
        {category.name}
      </p>
    )}
    <p className={`mt-1 font-semibold ${item.done ? 'text-subtle line-through' : 'text-fg'}`}>{item.title}</p>
    <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
      <dt className="text-subtle">Due</dt>
      <dd className="text-fg">{item.done ? 'Done' : item.dueDate ? dueLabel(item.dueDate, today) : '—'}</dd>
      <dt className="text-subtle">Priority</dt>
      <dd className="text-fg">{MOVE_PRIORITY_LABELS[item.priority]}</dd>
      {item.estimate != null && (
        <>
          <dt className="text-subtle">Estimate</dt>
          <dd className="text-fg">{formatMoney(item.estimate)}</dd>
        </>
      )}
      {item.actual != null && (
        <>
          <dt className="text-subtle">Spent</dt>
          <dd className="text-fg">{formatMoney(item.actual)}</dd>
        </>
      )}
    </dl>
    {owner && (
      <p className="mt-2 flex items-center gap-2 text-xs text-muted">
        <UserAvatar photoURL={owner.photoURL} displayName={owner.displayName} size={18} />
        {owner.displayName}
      </p>
    )}
    {item.notes && <p className="mt-2 line-clamp-3 text-xs text-muted">{item.notes}</p>}
    <p className="mt-2 text-[11px] text-subtle">Click to open</p>
  </div>
);

export const CalendarView = ({
  categories,
  items,
  members,
  today,
  moveDate,
  pendingIds,
  onToggle,
  onOpen,
  onAddOn
}: CalendarViewProps) => {
  const [cursor, setCursor] = useState(() => ({
    year: Number(today.slice(0, 4)),
    month: Number(today.slice(5, 7)) - 1
  }));

  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  const days = monthGrid(cursor.year, cursor.month, today);
  const byDate = itemsByDate(items);
  const weeks = days.length / 7;
  const monthLabel = new Date(Date.UTC(cursor.year, cursor.month, 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  });
  const categoryOf = (item: MoveItem) => categories.find(category => category.id === item.categoryId);
  const ownerOf = (item: MoveItem) => members.find(member => member.userId === item.ownerUserId);
  const monthDays = days.filter(day => day.inMonth && (byDate[day.date]?.length || day.date === moveDate));
  const undated = items.filter(item => !item.dueDate && !item.done).length;

  const go = (delta: number) => setCursor(current => shiftMonth(current.year, current.month, delta));
  const goToday = () => setCursor({ year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) - 1 });
  const goMoveDay = () =>
    moveDate && setCursor({ year: Number(moveDate.slice(0, 4)), month: Number(moveDate.slice(5, 7)) - 1 });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h2 className="mr-auto font-oswald text-3xl text-fg">{monthLabel}</h2>
        {moveDate && (
          <button
            type="button"
            onClick={goMoveDay}
            className="cursor-pointer rounded-lg border border-line px-3 py-1.5 text-sm text-fg hover:bg-surface-raised"
          >
            Moving day
          </button>
        )}
        <button
          type="button"
          onClick={goToday}
          className="cursor-pointer rounded-lg border border-line px-3 py-1.5 text-sm text-fg hover:bg-surface-raised"
        >
          Today
        </button>
        <div className="flex">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => go(-1)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-l-lg border border-line text-fg hover:bg-surface-raised"
          >
            <ChevronIcon direction="left" />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => go(1)}
            className="-ml-px flex h-9 w-9 cursor-pointer items-center justify-center rounded-r-lg border border-line text-fg hover:bg-surface-raised"
          >
            <ChevronIcon direction="right" />
          </button>
        </div>
      </div>

      {/* Month grid from sm up */}
      <div className="hidden rounded-2xl border border-line bg-surface sm:block">
        <div className="grid grid-cols-7 border-b border-line">
          {WEEKDAYS.map(day => (
            <div key={day} className="px-2 py-2 text-center text-xs font-semibold tracking-wide text-subtle uppercase">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((day, index) => {
            const dayItems = byDate[day.date] ?? [];
            const shown = expandedDay === day.date ? dayItems : dayItems.slice(0, MAX_CHIPS);
            const hidden = dayItems.length - shown.length;
            const column = index % 7;
            const row = Math.floor(index / 7);
            const isMoveDay = day.date === moveDate;
            const isPast = day.date < today;

            return (
              <div
                key={day.date}
                className={`group/day relative min-h-28 border-line p-1.5 ${column < 6 ? 'border-r' : ''} ${
                  row < weeks - 1 ? 'border-b' : ''
                } ${day.inMonth ? '' : 'bg-canvas/50'} ${isMoveDay ? 'bg-accent-soft' : ''}`}
              >
                <div className="mb-1 flex items-center justify-between">
                  <span
                    className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs tabular-nums ${
                      day.isToday
                        ? 'bg-accent font-semibold text-on-accent'
                        : day.inMonth
                          ? isPast
                            ? 'text-subtle'
                            : 'text-fg'
                          : 'text-subtle opacity-50'
                    }`}
                  >
                    {day.day}
                  </span>
                  <button
                    type="button"
                    aria-label={`Add an item due ${formatLongDate(day.date)}`}
                    onClick={() => onAddOn(day.date)}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-subtle opacity-0 transition-opacity group-hover/day:opacity-100 hover:bg-surface-raised hover:text-fg focus:opacity-100"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                  </button>
                </div>

                {isMoveDay && (
                  <p className="mb-1 flex items-center gap-1 rounded-md bg-accent px-1.5 py-0.5 text-[11px] font-semibold text-on-accent">
                    <TruckIcon className="h-3.5 w-3.5" />
                    Moving day
                  </p>
                )}

                <ul className="m-0 list-none space-y-1 p-0">
                  {shown.map(item => {
                    const category = categoryOf(item);
                    return (
                      <li key={item.id} className="group/chip relative">
                        <button
                          type="button"
                          onClick={() => onOpen(item)}
                          style={category ? categoryTint(category.color, item.done ? 8 : 18) : undefined}
                          className={`flex w-full cursor-pointer items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-left text-xs transition-shadow hover:ring-1 hover:ring-line focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                            item.done ? 'text-subtle line-through' : 'text-fg'
                          }`}
                        >
                          {item.done ? (
                            <CheckIcon className="h-3 w-3 shrink-0" />
                          ) : (
                            category && <CategoryDot color={category.color} className="h-1.5 w-1.5" />
                          )}
                          <span className="truncate">{item.title}</span>
                        </button>
                        <ItemPreview
                          item={item}
                          category={category}
                          owner={ownerOf(item)}
                          today={today}
                          alignRight={column >= 4}
                          above={row >= weeks - 2}
                        />
                      </li>
                    );
                  })}
                </ul>
                {(hidden > 0 || expandedDay === day.date) && dayItems.length > MAX_CHIPS && (
                  <button
                    type="button"
                    onClick={() => setExpandedDay(expandedDay === day.date ? null : day.date)}
                    className="mt-1 cursor-pointer px-1.5 text-[11px] text-link hover:underline"
                  >
                    {hidden > 0 ? `+${hidden} more` : 'Show less'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Agenda on phones */}
      <div className="space-y-5 sm:hidden">
        {monthDays.length === 0 && <p className="py-10 text-center text-muted">Nothing due this month.</p>}
        {monthDays.map(day => (
          <section key={day.date}>
            <h3
              className={`mb-1 flex items-center gap-2 text-sm font-semibold ${day.isToday ? 'text-link' : 'text-muted'}`}
            >
              {formatLongDate(day.date)}
              {day.date === moveDate && (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-xs text-on-accent">
                  <TruckIcon className="h-3.5 w-3.5" />
                  Moving day
                </span>
              )}
            </h3>
            <ul className="m-0 list-none p-0">
              {(byDate[day.date] ?? []).map(item => (
                <ItemRow
                  key={item.id}
                  item={item}
                  today={today}
                  category={categoryOf(item)}
                  owner={ownerOf(item)}
                  pending={pendingIds.has(item.id)}
                  onToggle={() => onToggle(item)}
                  onOpen={() => onOpen(item)}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>

      {undated > 0 && (
        <p className="mt-4 text-sm text-subtle">
          {undated} open {undated === 1 ? 'item has' : 'items have'} no due date and {undated === 1 ? 'isn’t' : 'aren’t'}{' '}
          on the calendar.
        </p>
      )}
    </div>
  );
};
