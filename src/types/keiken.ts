export type ExperienceStatus = 'done' | 'wishlist';

export interface ExperienceGroup {
  experienceGroupId: string;
  name: string;
  description: string;
  categories: string[];
  createdBy: string;
  members: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ExperienceGroupInput {
  name?: string;
  description?: string;
  categories?: string[];
}

export interface Experience {
  experienceId: string;
  experienceGroupId: string;
  status: ExperienceStatus;
  title: string;
  category: string;
  rating: number | null;
  // 'YYYY-MM', 'YYYY-MM-DD', older free text, or ''
  date: string;
  location: string;
  link: string;
  description: string;
  notes: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExperienceInput {
  status?: ExperienceStatus;
  title?: string;
  category?: string;
  rating?: number | null;
  date?: string;
  location?: string;
  link?: string;
  description?: string;
  notes?: string;
}

export type ExperienceSort = 'newest' | 'rating' | 'title';

export interface GroupStats {
  done: number;
  wishlist: number;
  averageRating: number | null;
  topCategory: string | null;
  lastActivity: string | null;
}
