import type { Experience, ExperienceSort, ExperienceStatus, GroupStats } from '@/types/keiken';

// Seed categories for a new group (keiken spec OQ-03)
export const DEFAULT_CATEGORIES = ['Restaurant', 'Bar', 'Show', 'Activity', 'Trip', 'Other'];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const STRUCTURED_DATE = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/;

/** '2026-11' → 'Nov 2026', '2026-11-28' → 'Nov 28, 2026'; older free text is shown as written. */
export const formatExperienceDate = (date: string): string => {
  const match = STRUCTURED_DATE.exec(date);
  if (!match) return date;
  const [, year, month, day] = match;
  const name = MONTHS[Number(month) - 1];
  return day ? `${name} ${Number(day)}, ${year}` : `${name} ${year}`;
};

/** Splits a stored date into month-input and day parts for editing; free text can't be edited structurally. */
export const splitExperienceDate = (date: string): { month: string; day: string } => {
  const match = STRUCTURED_DATE.exec(date);
  return match
    ? { month: `${match[1]}-${match[2]}`, day: match[3] ? String(Number(match[3])) : '' }
    : { month: '', day: '' };
};

export const joinExperienceDate = (month: string, day: string): string => {
  if (!month) return '';
  const dayNumber = Number(day);
  return dayNumber >= 1 && dayNumber <= 31 ? `${month}-${String(dayNumber).padStart(2, '0')}` : month;
};

const average = (values: number[]) =>
  values.length ? Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10 : null;

export const groupStats = (experiences: Experience[]): GroupStats => {
  const done = experiences.filter(experience => experience.status === 'done');
  const counts = new Map<string, number>();
  for (const experience of done) {
    if (experience.category) counts.set(experience.category, (counts.get(experience.category) ?? 0) + 1);
  }
  const topCategory = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? null;
  const lastActivity = experiences.reduce<string | null>(
    (latest, experience) => (!latest || experience.updatedAt > latest ? experience.updatedAt : latest),
    null
  );
  return {
    done: done.length,
    wishlist: experiences.length - done.length,
    averageRating: average(
      done.map(experience => experience.rating).filter((rating): rating is number => rating !== null)
    ),
    topCategory,
    lastActivity
  };
};

interface ExperienceFilter {
  status: ExperienceStatus;
  category: string | null;
  query: string;
}

export const filterExperiences = (experiences: Experience[], { status, category, query }: ExperienceFilter) => {
  const needle = query.trim().toLowerCase();
  return experiences.filter(
    experience =>
      experience.status === status &&
      (!category || experience.category === category) &&
      (!needle ||
        [experience.title, experience.location, experience.description, experience.notes].some(field =>
          field.toLowerCase().includes(needle)
        ))
  );
};

// Structured dates sort before free text; undated items fall back to when they were added
const sortKey = (experience: Experience) =>
  STRUCTURED_DATE.test(experience.date) ? experience.date : experience.createdAt.slice(0, 10);

export const sortExperiences = (experiences: Experience[], sort: ExperienceSort): Experience[] => {
  const sorted = [...experiences];
  if (sort === 'title') return sorted.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === 'rating') {
    return sorted.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1) || a.title.localeCompare(b.title));
  }
  return sorted.sort((a, b) => sortKey(b).localeCompare(sortKey(a)) || b.createdAt.localeCompare(a.createdAt));
};

/** Google Maps search link for a free-text location. */
export const mapsUrl = (location: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;

/** A random item, avoiding the previous pick when there's another choice (keiken spec FR-11). */
export const pickRandom = <T extends { experienceId: string }>(
  items: T[],
  previousId: string | null = null,
  random: () => number = Math.random
): T | null => {
  const pool = items.length > 1 && previousId ? items.filter(item => item.experienceId !== previousId) : items;
  return pool.length ? pool[Math.floor(random() * pool.length)] : null;
};

/** The newest experience photo in a group, used as the group's cover (keiken spec FR-13). */
export const groupCover = (experiences: Experience[]): string | null =>
  [...experiences]
    .filter(experience => experience.photos?.length)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]?.photos[0].url ?? null;
