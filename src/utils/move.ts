import type { CalendarDay, MoveBudget, MoveCategoryStats, MoveItem, MovePriority, TimelineBucket } from '@/types/move';

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_DAYS = 7;
const PRIORITY_RANK: Record<MovePriority, number> = { high: 0, normal: 1, low: 2 };

const pad = (n: number) => String(n).padStart(2, '0');

// Local calendar day, so "today" matches the wall clock rather than UTC
export const toIsoDate = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const isoToUtc = (iso: string) =>
  Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));

export const daysBetween = (from: string, to: string): number => Math.round((isoToUtc(to) - isoToUtc(from)) / DAY_MS);

export const addDays = (iso: string, days: number): string => {
  const date = new Date(isoToUtc(iso) + days * DAY_MS);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
};

export const formatMoney = (value: number): string => `$${Math.round(value).toLocaleString('en-US')}`;

export const formatShortDate = (iso: string): string =>
  new Date(isoToUtc(iso)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export const formatLongDate = (iso: string): string =>
  new Date(isoToUtc(iso)).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  });

// "Today", "Tomorrow", "In 3 days", "2 days late", else "Mar 15"
export const dueLabel = (dueDate: string, today: string): string => {
  const days = daysBetween(today, dueDate);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  if (days < 0) return `${-days} days late`;
  if (days < WEEK_DAYS) return `In ${days} days`;
  return formatShortDate(dueDate);
};

export const moveCountdown = (moveDate: string, today: string): { value: string; unit: string } => {
  const days = daysBetween(today, moveDate);
  if (days > 1) return { value: String(days), unit: 'days to go' };
  if (days === 1) return { value: '1', unit: 'day to go' };
  if (days === 0) return { value: 'Today', unit: 'is moving day' };
  return { value: String(-days), unit: days === -1 ? 'day in Madison' : 'days in Madison' };
};

export const progressOf = (items: MoveItem[]) => {
  const done = items.filter(item => item.done).length;
  return { done, total: items.length, percent: items.length ? Math.round((done / items.length) * 100) : 0 };
};

export const budgetOf = (items: MoveItem[]): MoveBudget =>
  items.reduce<MoveBudget>(
    (sum, item) => ({
      estimated: sum.estimated + (item.estimate ?? 0),
      actual: sum.actual + (item.actual ?? 0),
      remaining: sum.remaining + (!item.done && item.actual == null ? (item.estimate ?? 0) : 0)
    }),
    { estimated: 0, actual: 0, remaining: 0 }
  );

export const categoryStatsOf = (items: MoveItem[], categoryId: string): MoveCategoryStats => {
  const mine = items.filter(item => item.categoryId === categoryId);
  const { done, total } = progressOf(mine);
  return { ...budgetOf(mine), done, total };
};

// Open items in their saved order with high priority first; done items sink to the bottom
export const sortChecklist = (items: MoveItem[]): MoveItem[] =>
  [...items].sort(
    (a, b) =>
      Number(a.done) - Number(b.done) ||
      PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
      a.order - b.order ||
      a.createdAt - b.createdAt
  );

/** The open items to do next: soonest due first, then the ones with no date. */
export const nextUp = (items: MoveItem[], count: number): MoveItem[] =>
  sortChecklist(items.filter(item => !item.done))
    .sort((a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'))
    .slice(0, count);

export const timelineBucketOf = (item: MoveItem, today: string): TimelineBucket => {
  if (item.done) return 'done';
  if (!item.dueDate) return 'undated';
  const days = daysBetween(today, item.dueDate);
  if (days < 0) return 'overdue';
  if (days < WEEK_DAYS) return 'thisWeek';
  return 'later';
};

export const TIMELINE_ORDER: TimelineBucket[] = ['overdue', 'thisWeek', 'later', 'undated', 'done'];

export const groupTimeline = (items: MoveItem[], today: string) =>
  TIMELINE_ORDER.map(bucket => ({
    bucket,
    items: items
      .filter(item => timelineBucketOf(item, today) === bucket)
      .sort(
        (a, b) =>
          (a.dueDate ?? '').localeCompare(b.dueDate ?? '') ||
          PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
          a.title.localeCompare(b.title)
      )
  })).filter(group => group.items.length > 0);

export const itemsByDate = (items: MoveItem[]): Record<string, MoveItem[]> =>
  items.reduce<Record<string, MoveItem[]>>((map, item) => {
    if (item.dueDate) (map[item.dueDate] ??= []).push(item);
    return map;
  }, {});

// Whole weeks (Sunday first) covering the month; `month` is 0-11
export const monthGrid = (year: number, month: number, today: string): CalendarDay[] => {
  const first = `${year}-${pad(month + 1)}-01`;
  const leading = new Date(isoToUtc(first)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells = Math.ceil((leading + daysInMonth) / WEEK_DAYS) * WEEK_DAYS;
  const start = addDays(first, -leading);

  return Array.from({ length: cells }, (_, index) => {
    const date = addDays(start, index);
    return {
      date,
      day: Number(date.slice(8, 10)),
      inMonth: Number(date.slice(5, 7)) === month + 1,
      isToday: date === today
    };
  });
};

export const shiftMonth = (year: number, month: number, delta: number) => {
  const total = year * 12 + month + delta;
  return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 };
};

export const parseMoney = (value: string): number | null => {
  const cleaned = value.replace(/[$,\s]/g, '');
  if (!cleaned) return null;
  const amount = Number(cleaned);
  return Number.isFinite(amount) && amount >= 0 ? Math.round(amount) : null;
};
