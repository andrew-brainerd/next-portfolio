'use server';

import { apiRequest } from '@/api/client';
import type { ApiResult } from '@/types/api';
import type { GpuCase, GpuPageData, GpuSearch, GpuSearchResult } from '@/types/gpu';

export const getGpuPage = async (): Promise<ApiResult<GpuPageData>> => apiRequest('get', '/gpu');

export const searchGpus = async (search: GpuSearch): Promise<ApiResult<GpuSearchResult>> =>
  apiRequest('post', '/gpu/search', search, 25000);

export const startGpuCase = async (url: string): Promise<ApiResult<GpuCase>> =>
  apiRequest('post', '/gpu/case', { url });

export const getGpuCase = async (id: string): Promise<ApiResult<GpuCase>> =>
  apiRequest('get', `/gpu/case/${encodeURIComponent(id)}`);
