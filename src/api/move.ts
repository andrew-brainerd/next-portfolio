'use server';

import { apiRequest } from '@/api/client';
import type { ApiResult } from '@/types/api';
import type {
  MoveBoard,
  MoveCategory,
  MoveCategoryInput,
  MoveItem,
  MoveItemInput,
  MoveSettings,
  MoveSettingsInput
} from '@/types/move';

export const getMoveBoard = async (): Promise<ApiResult<MoveBoard>> => apiRequest<MoveBoard>('get', '/us/move');

export const saveMoveSettings = async (input: MoveSettingsInput): Promise<ApiResult<MoveSettings>> =>
  apiRequest<MoveSettings>('put', '/us/move/settings', input);

export const createMoveCategory = async (input: MoveCategoryInput): Promise<ApiResult<MoveCategory>> =>
  apiRequest<MoveCategory>('post', '/us/move/categories', input);

export const updateMoveCategory = async (id: string, input: MoveCategoryInput): Promise<ApiResult<MoveCategory>> =>
  apiRequest<MoveCategory>('patch', `/us/move/categories/${id}`, input);

export const deleteMoveCategory = async (id: string): Promise<ApiResult<unknown>> =>
  apiRequest('delete', `/us/move/categories/${id}`);

export const createMoveItem = async (input: MoveItemInput): Promise<ApiResult<MoveItem>> =>
  apiRequest<MoveItem>('post', '/us/move/items', input);

export const updateMoveItem = async (id: string, input: MoveItemInput): Promise<ApiResult<MoveItem>> =>
  apiRequest<MoveItem>('patch', `/us/move/items/${id}`, input);

export const deleteMoveItem = async (id: string): Promise<ApiResult<unknown>> =>
  apiRequest('delete', `/us/move/items/${id}`);
