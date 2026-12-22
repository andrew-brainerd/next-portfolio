'use server';

import type {
  ApiUsage,
  ShowType,
  StreamingServiceRef,
  WatchItem,
  WatchListResponse,
  WatchMedia,
  WatchSearchResult,
  WatchSettings,
  WatchStatus
} from 'types/watch';
import { apiRequest, getRequest, postRequest, putRequest } from 'api/client';
import type { ApiResult } from 'types/api';

export const searchWatch = async (q: string): Promise<WatchSearchResult[] | undefined> =>
  getRequest<WatchSearchResult[]>('/watch/search', { q });

export const getWatchList = async (): Promise<WatchListResponse | undefined> =>
  getRequest<WatchListResponse>('/watch/list');

export const getWatchUsage = async (): Promise<ApiUsage[] | undefined> => getRequest<ApiUsage[]>('/watch/usage');

export const addToWatch = async (input: { id: string; showType: ShowType; status?: WatchStatus }): Promise<WatchItem> =>
  postRequest<typeof input, WatchItem>('/watch/list', input);

export const updateWatchItem = async (
  id: string,
  patch: { status?: WatchStatus; progress?: { season: number; episode: number }; favorite?: boolean }
): Promise<ApiResult<WatchItem>> => apiRequest<WatchItem>('patch', `/watch/list/${id}`, patch);

export const removeFromWatch = async (id: string): Promise<ApiResult<unknown>> =>
  apiRequest('delete', `/watch/list/${id}`);

export const getWatchMedia = async (id: string, type: ShowType): Promise<WatchMedia | undefined> =>
  getRequest<WatchMedia>(`/watch/media/${id}`, { type });

export const getWatchServices = async (): Promise<StreamingServiceRef[] | undefined> =>
  getRequest<StreamingServiceRef[]>('/watch/services');

export const getWatchSettings = async (): Promise<WatchSettings | undefined> =>
  getRequest<WatchSettings>('/watch/settings');

export const updateWatchSettings = async (settings: Partial<WatchSettings>): Promise<WatchSettings> =>
  putRequest<Partial<WatchSettings>, WatchSettings>('/watch/settings', settings);
