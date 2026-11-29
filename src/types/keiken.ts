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

export interface ExperiencePhoto {
  photoId: string;
  url: string;
}

export interface Experience {
  experienceId: string;
  experienceGroupId: string;
  status: ExperienceStatus;
  title: string;
  category: string;
  // Average of `ratings`
  rating: number | null;
  // Each member's own rating, by uid
  ratings: Record<string, number>;
  // 'YYYY-MM', 'YYYY-MM-DD', older free text, or ''
  date: string;
  location: string;
  link: string;
  description: string;
  notes: string;
  // The first photo is the cover
  photos: ExperiencePhoto[];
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

export interface GroupMember {
  uid: string;
  name: string;
  photoURL: string | null;
  isCreator: boolean;
}

export interface PendingInvite {
  inviteId: string;
  channel: 'email' | 'sms';
  // Email address, or a masked phone number
  sentTo: string;
  createdAt: string;
  expiresAt: string;
  link: string;
}

export interface InviteInfo {
  groupName: string;
  inviterName: string;
  status: 'pending' | 'accepted' | 'revoked' | 'expired';
  alreadyMember: boolean;
  experienceGroupId?: string;
}
