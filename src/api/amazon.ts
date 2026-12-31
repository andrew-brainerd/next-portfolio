'use server';

import { apiRequest } from '@/api/client';
import type { AmazonHistory } from '@/types/amazon';
import type { ApiResult } from '@/types/api';

export const getAmazonHistory = async (prices: boolean): Promise<ApiResult<AmazonHistory>> =>
  apiRequest<AmazonHistory>('get', `/amazon?prices=${prices === true}`);
