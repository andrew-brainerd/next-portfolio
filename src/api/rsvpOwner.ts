'use server';

import type { RsvpBreakdown } from '@/types/rsvp';
import { getRequest } from '@/api/client';

/**
 * Owner-only full RSVP breakdown (Going / Maybe / Can't make it). Auth'd —
 * the backend rejects anyone but the configured event owner.
 */
export const getAllRsvps = async (): Promise<RsvpBreakdown | undefined> => {
  return getRequest<RsvpBreakdown>('/rsvp/all');
};
