export type MovePriority = 'low' | 'normal' | 'high';

export type MoveView = 'checklist' | 'timeline' | 'calendar';

export interface MoveSettings {
  // Calendar day, YYYY-MM-DD
  moveDate?: string;
  origin: string;
  destination: string;
  // The home (a listing id) and the TV we've chosen
  homeId?: string;
  tvId?: string;
}

export interface MoveCategory {
  id: string;
  name: string;
  color: string;
  order: number;
  createdAt: number;
}

export interface MoveItem {
  id: string;
  categoryId: string;
  title: string;
  dueDate?: string;
  estimate?: number;
  actual?: number;
  ownerUserId?: string;
  notes?: string;
  link?: string;
  priority: MovePriority;
  done: boolean;
  doneAt?: number;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface MoveMember {
  userId: string;
  displayName: string;
  photoURL?: string;
}

export interface MoveBoard {
  settings: MoveSettings;
  members: MoveMember[];
  categories: MoveCategory[];
  items: MoveItem[];
}

// null clears an optional field
export type MoveItemInput = Partial<{
  categoryId: string;
  title: string;
  dueDate: string | null;
  estimate: number | null;
  actual: number | null;
  ownerUserId: string | null;
  notes: string | null;
  link: string | null;
  priority: MovePriority;
  done: boolean;
}>;

export interface MoveCategoryInput {
  name?: string;
  color?: string;
}

export interface MoveSettingsInput {
  moveDate?: string | null;
  origin?: string;
  destination?: string;
  homeId?: string | null;
  tvId?: string | null;
}

export interface MoveBudget {
  estimated: number;
  actual: number;
  // Estimates of open items that have no actual yet
  remaining: number;
}

export interface MoveCategoryStats extends MoveBudget {
  total: number;
  done: number;
}

export type TimelineBucket = 'overdue' | 'thisWeek' | 'later' | 'undated' | 'done';

export interface CalendarDay {
  date: string;
  day: number;
  inMonth: boolean;
  isToday: boolean;
}
