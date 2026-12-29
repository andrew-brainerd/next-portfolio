import { describe, expect, it } from 'vitest';

import {
  addDays,
  budgetOf,
  categoryStatsOf,
  daysBetween,
  dueLabel,
  formatMoney,
  groupTimeline,
  itemsByDate,
  monthGrid,
  moveCountdown,
  nextUp,
  parseMoney,
  progressOf,
  shiftMonth,
  sortChecklist,
  timelineBucketOf,
  toIsoDate
} from '@/utils/move';
import type { MoveItem } from '@/types/move';

let nextId = 0;
const item = (overrides: Partial<MoveItem> = {}): MoveItem => ({
  id: `i${nextId++}`,
  categoryId: 'c1',
  title: 'Item',
  priority: 'normal',
  done: false,
  order: 0,
  createdAt: 1,
  updatedAt: 1,
  ...overrides
});

const TODAY = '2027-03-10';

describe('dates', () => {
  it('formats a local day', () => {
    expect(toIsoDate(new Date(2027, 0, 5, 23, 30))).toBe('2027-01-05');
  });

  it('counts days across months and DST', () => {
    expect(daysBetween('2027-03-10', '2027-04-01')).toBe(22);
    expect(daysBetween('2027-03-10', '2027-03-01')).toBe(-9);
    expect(addDays('2027-02-27', 3)).toBe('2027-03-02');
  });

  it('labels due dates relative to today', () => {
    expect(dueLabel('2027-03-10', TODAY)).toBe('Today');
    expect(dueLabel('2027-03-11', TODAY)).toBe('Tomorrow');
    expect(dueLabel('2027-03-09', TODAY)).toBe('Yesterday');
    expect(dueLabel('2027-03-07', TODAY)).toBe('3 days late');
    expect(dueLabel('2027-03-14', TODAY)).toBe('In 4 days');
    expect(dueLabel('2027-04-02', TODAY)).toBe('Apr 2');
  });
});

describe('money', () => {
  it('formats whole dollars', () => {
    expect(formatMoney(1249.6)).toBe('$1,250');
  });

  it('parses what people type', () => {
    expect(parseMoney('$1,200')).toBe(1200);
    expect(parseMoney(' ')).toBeNull();
    expect(parseMoney('-4')).toBeNull();
    expect(parseMoney('abc')).toBeNull();
  });
});

describe('progress and budget', () => {
  const items = [
    item({ estimate: 3000, actual: 3200, done: true }),
    item({ estimate: 500 }),
    item({ estimate: 200, actual: 150 }),
    item({ categoryId: 'c2', estimate: 100 })
  ];

  it('counts done items', () => {
    expect(progressOf(items)).toEqual({ done: 1, total: 4, percent: 25 });
    expect(progressOf([])).toEqual({ done: 0, total: 0, percent: 0 });
  });

  it('leaves out paid or finished items from what is left to spend', () => {
    expect(budgetOf(items)).toEqual({ estimated: 3800, actual: 3350, remaining: 600 });
  });

  it('scopes stats to one category', () => {
    expect(categoryStatsOf(items, 'c2')).toEqual({ estimated: 100, actual: 0, remaining: 100, done: 0, total: 1 });
  });
});

describe('sortChecklist', () => {
  it('puts high priority first and done last', () => {
    const sorted = sortChecklist([
      item({ id: 'done', done: true, priority: 'high' }),
      item({ id: 'low', priority: 'low' }),
      item({ id: 'b', order: 2 }),
      item({ id: 'a', order: 1 }),
      item({ id: 'high', priority: 'high', order: 9 })
    ]);
    expect(sorted.map(i => i.id)).toEqual(['high', 'a', 'b', 'low', 'done']);
  });
});

describe('timeline', () => {
  it('buckets by due date', () => {
    expect(timelineBucketOf(item({ dueDate: '2027-03-09' }), TODAY)).toBe('overdue');
    expect(timelineBucketOf(item({ dueDate: '2027-03-16' }), TODAY)).toBe('thisWeek');
    expect(timelineBucketOf(item({ dueDate: '2027-03-17' }), TODAY)).toBe('later');
    expect(timelineBucketOf(item(), TODAY)).toBe('undated');
    expect(timelineBucketOf(item({ dueDate: '2027-03-01', done: true }), TODAY)).toBe('done');
  });

  it('groups in order and skips empty buckets', () => {
    const groups = groupTimeline(
      [item({ id: 'b', dueDate: '2027-04-02' }), item({ id: 'a', dueDate: '2027-03-20' }), item({ id: 'x' })],
      TODAY
    );
    expect(groups.map(g => g.bucket)).toEqual(['later', 'undated']);
    expect(groups[0].items.map(i => i.id)).toEqual(['a', 'b']);
  });
});

describe('calendar', () => {
  it('fills whole weeks starting on Sunday', () => {
    // March 2027 starts on a Monday and has 31 days
    const grid = monthGrid(2027, 2, TODAY);
    expect(grid).toHaveLength(35);
    expect(grid[0]).toEqual({ date: '2027-02-28', day: 28, inMonth: false, isToday: false });
    expect(grid[1].date).toBe('2027-03-01');
    expect(grid.find(d => d.isToday)?.date).toBe(TODAY);
    expect(grid.at(-1)?.date).toBe('2027-04-03');
  });

  it('wraps months across years', () => {
    expect(shiftMonth(2027, 0, -1)).toEqual({ year: 2026, month: 11 });
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
  });

  it('indexes items by due date', () => {
    const map = itemsByDate([item({ id: 'a', dueDate: TODAY }), item({ id: 'b', dueDate: TODAY }), item({ id: 'c' })]);
    expect(Object.keys(map)).toEqual([TODAY]);
    expect(map[TODAY].map(i => i.id)).toEqual(['a', 'b']);
  });
});

describe('landing page', () => {
  it('counts down to the move and up from it', () => {
    const at = (today: string) => Object.values(moveCountdown('2027-01-10', today)).join(' ');
    expect(['2027-01-01', '2027-01-09', '2027-01-10', '2027-01-11', '2027-01-12'].map(at)).toEqual([
      '9 days to go',
      '1 day to go',
      'Today is moving day',
      '1 day in Madison',
      '2 days in Madison'
    ]);
  });

  it('puts the soonest open items first and undated ones last', () => {
    const items = [
      item({ id: 'undated' }),
      item({ id: 'important', priority: 'high' }),
      item({ id: 'done', done: true, dueDate: '2027-01-01' }),
      item({ id: 'later', dueDate: '2027-02-01' }),
      item({ id: 'soon', dueDate: '2027-01-02' })
    ];
    expect(nextUp(items, 4).map(({ id }) => id)).toEqual(['soon', 'later', 'important', 'undated']);
  });
});
