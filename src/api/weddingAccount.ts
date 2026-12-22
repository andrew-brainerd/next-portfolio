'use server';

import type {
  PublicWeddingConfig,
  WeddingConfig,
  WeddingMessage,
  WeddingQuizEntry,
  WeddingRsvpBreakdown
} from '@/types/wedding';
import { deleteRequest, getRequest, patchRequest, putRequest } from '@/api/client';

// Calls that go through the server; the guests' own calls in `wedding.ts` go straight from the browser.

/**
 * Public wedding config for the guest storybook. The backend strips the
 * guest passcode before responding; no auth required.
 */
export const getPublicWeddingConfig = async (): Promise<PublicWeddingConfig | undefined> => {
  return getRequest<PublicWeddingConfig>('/wedding/config');
};

/**
 * Whether the signed-in user is a wedding admin (WEDDING_ADMINS in brainerd-api).
 * Admins skip the passcode and see the guide before it opens. Signed-out → false.
 */
export const isWeddingAdmin = async (): Promise<boolean> => {
  const access = await getRequest<{ admin: boolean }>('/wedding/access');
  return access?.admin ?? false;
};

/**
 * Owner-only: full wedding config including the guest passcode — feeds the
 * CMS form. The backend 403s anyone but the configured wedding owner, so a
 * non-owner just gets `undefined` here.
 */
export const getFullWeddingConfig = async (): Promise<WeddingConfig | undefined> => {
  return getRequest<WeddingConfig>('/wedding/config/full');
};

/**
 * Owner-only: save the full wedding config (including the guest passcode).
 * Throws on failure (non-owner, invalid body, network) — callers surface it.
 */
export const updateWeddingConfig = async (config: WeddingConfig): Promise<WeddingConfig> => {
  return putRequest<WeddingConfig, WeddingConfig>('/wedding/config', config);
};

/**
 * Owner-only full RSVP breakdown for the settings page. The backend 403s
 * anyone but the configured wedding owner, so non-owners get `undefined`.
 */
export const getWeddingRsvps = async (): Promise<WeddingRsvpBreakdown | undefined> => {
  return getRequest<WeddingRsvpBreakdown>('/wedding/rsvp/all');
};

/** Owner-only: every quiz entry (practice runs flagged), ranked. */
export const getWeddingQuizEntries = async (): Promise<WeddingQuizEntry[] | undefined> => {
  return getRequest<WeddingQuizEntry[]>('/wedding/quiz/entries');
};

/** Owner-only: remove a quiz entry, e.g. one with an inappropriate name. */
export const deleteWeddingQuizEntry = async (id: string): Promise<void> => {
  return deleteRequest(`/wedding/quiz/entries/${encodeURIComponent(id)}`);
};

/** Owner-only: every guest message, newest first. */
export const getWeddingMessages = async (): Promise<WeddingMessage[] | undefined> => {
  return getRequest<WeddingMessage[]>('/wedding/messages');
};

/** Owner-only: mark a guest message read or unread. */
export const setWeddingMessageRead = async (id: string, read: boolean): Promise<WeddingMessage | undefined> => {
  return patchRequest<{ read: boolean }, WeddingMessage | undefined>(`/wedding/messages/${encodeURIComponent(id)}`, {
    read
  });
};
