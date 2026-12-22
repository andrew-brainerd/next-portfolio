'use server';

import { cache } from 'react';

import { apiRequest, getRequest } from '@/api/client';
import type { ApiResult } from '@/types/api';
import type {
  GoogleAnswer,
  TourBooking,
  TourBookings,
  TourDrives,
  ZillowAnswer,
  ZillowFavorite,
  ZillowFavorites,
  ZillowProperty,
  ZillowResearchMap
} from '@/types/zillow';

// Claude and Gemini can take longer than the client's 15-second default
const ASK_TIMEOUT_MS = 29000;

// One request per page view, however many parts of the page ask
const fetchProperties = cache(() => getRequest<ZillowProperty[]>('/zillow'));

/**
 * Get all Zillow property listings
 * @returns Promise with array of Zillow properties or undefined
 */
export const getZillowProperties = async (): Promise<ZillowProperty[] | undefined> => {
  return fetchProperties();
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

/** Viewings we've booked, by address. Members only; anyone else gets an empty map. */
export const getTourBookings = async (): Promise<TourBookings> =>
  (await getRequest<TourBookings>('/zillow/tour/bookings').catch(() => undefined)) ?? {};

/** Save a booked viewing for one home. Members only. */
export const saveTourBooking = async (address: string, booking: TourBooking): Promise<ApiResult<TourBooking>> =>
  apiRequest<TourBooking>('put', `/zillow/tour/bookings/${encodeURIComponent(address)}`, booking);

/** Remove a booked viewing. Members only. */
export const removeTourBooking = async (address: string): Promise<ApiResult<unknown>> =>
  apiRequest('delete', `/zillow/tour/bookings/${encodeURIComponent(address)}`);

/** The address the commutes are measured to, for map links. Members only; anyone else gets null. */
export const getZillowWorkAddress = async (): Promise<string | null> =>
  (await getRequest<{ address: string | null }>('/zillow/work').catch(() => undefined))?.address ?? null;

/** Put a home on our hidden list, or take it off. Members only. */
export const setHomeHidden = async (address: string, hidden: boolean): Promise<ApiResult<unknown>> =>
  apiRequest(hidden ? 'put' : 'delete', `/zillow/hidden/${encodeURIComponent(address)}`);

/** Replace the photos hidden on one home; an empty list shows them all. Members only. */
export const saveHiddenPhotos = async (address: string, photos: string[]): Promise<ApiResult<string[]>> =>
  apiRequest<string[]>('put', `/zillow/hidden-photos/${encodeURIComponent(address)}`, { photos });

/** Our favorite things about each home, by address. Members only; anyone else gets an empty map. */
export const getZillowFavorites = async (): Promise<ZillowFavorites> =>
  (await getRequest<ZillowFavorites>('/zillow/favorites').catch(() => undefined)) ?? {};

/** Replace one home's favorites; an empty list clears them. Members only. */
export const saveZillowFavorites = async (address: string, tags: ZillowFavorite[]): Promise<ApiResult<ZillowFavorite[]>> =>
  apiRequest<ZillowFavorite[]>('put', `/zillow/favorites/${encodeURIComponent(address)}`, { tags });
