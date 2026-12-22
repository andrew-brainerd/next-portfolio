'use server';

import { getRequest, putRequest } from 'api/client';
import type { ThemePreferences, UserPreferencesResponse } from '@/types/theme';

// undefined means the request failed; {} means the account has no saved preferences yet
export const getUserPreferences = async (): Promise<UserPreferencesResponse | undefined> =>
  getRequest<UserPreferencesResponse>('/user/preferences');

export const putUserSiteTheme = async (siteTheme: ThemePreferences): Promise<UserPreferencesResponse> =>
  putRequest<UserPreferencesResponse, UserPreferencesResponse>('/user/preferences', { siteTheme });
