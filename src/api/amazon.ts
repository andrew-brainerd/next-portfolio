'use server';

import { apiRequest } from '@/api/client';
import type { AmazonHistory, AmazonReveal } from '@/types/amazon';
import type { ApiResult } from '@/types/api';

export const getAmazonHistory = async ({ prices, sensitive }: AmazonReveal): Promise<ApiResult<AmazonHistory>> =>
  apiRequest<AmazonHistory>('get', `/amazon?prices=${prices === true}&sensitive=${sensitive === true}`);
