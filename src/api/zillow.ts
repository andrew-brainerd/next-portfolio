'use server';

import { apiRequest, getRequest } from '@/api/client';
import type { ApiResult } from '@/types/api';
import type { GoogleAnswer, TourDrives, ZillowAnswer, ZillowProperty, ZillowResearchMap } from '@/types/zillow';

// Claude and Gemini can take longer than the client's 15-second default
const ASK_TIMEOUT_MS = 29000;

/**
 * Get all Zillow property listings
 * @returns Promise with array of Zillow properties or undefined
 */
export const getZillowProperties = async (): Promise<ZillowProperty[] | undefined> => {
  return getRequest<ZillowProperty[]>('/zillow');
};

export const askAboutProperties = async (question: string): Promise<ApiResult<ZillowAnswer>> =>
  apiRequest<ZillowAnswer>('post', '/zillow/ask', { question }, ASK_TIMEOUT_MS);

export const askGoogleAboutProperty = async (id: string): Promise<ApiResult<GoogleAnswer>> =>
  apiRequest<GoogleAnswer>('post', '/zillow/ask-google', { id }, ASK_TIMEOUT_MS);

/** Saved research by home id. Members only; anyone else gets undefined. */
export const getZillowResearch = async (): Promise<ZillowResearchMap | undefined> =>
  getRequest<ZillowResearchMap>('/zillow/research');

/** Drive times between the homes, and to and from the starting address when one is given. */
export const getTourDrives = async (start: string): Promise<ApiResult<TourDrives>> =>
  apiRequest<TourDrives>('post', '/zillow/tour/drives', { start: start.trim() || null });

/** The address the commutes are measured to, for map links. Members only; anyone else gets null. */
export const getZillowWorkAddress = async (): Promise<string | null> =>
  (await getRequest<{ address: string | null }>('/zillow/work').catch(() => undefined))?.address ?? null;

/** Put a home on our hidden list, or take it off. Members only. */
export const setHomeHidden = async (address: string, hidden: boolean): Promise<ApiResult<unknown>> =>
  apiRequest(hidden ? 'put' : 'delete', `/zillow/hidden/${encodeURIComponent(address)}`);
