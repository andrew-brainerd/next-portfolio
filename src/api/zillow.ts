'use server';

import { apiRequest, getRequest } from '@/api/client';
import type { ApiResult } from '@/types/api';
import type { GoogleAnswer, ZillowAnswer, ZillowProperty } from '@/types/zillow';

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
