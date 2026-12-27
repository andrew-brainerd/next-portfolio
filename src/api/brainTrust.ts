'use server';

import QRCode from 'qrcode';

import { apiRequest } from '@/api/client';
import type { ApiResult } from '@/types/api';
import type {
  BrainTrustControlAction,
  BrainTrustGame,
  BrainTrustJoinInput,
  BrainTrustPreset,
  BrainTrustProfile,
  BrainTrustRating,
  BrainTrustResponse,
  BrainTrustSeats,
  BrainTrustSettings
} from '@/types/brainTrust';

// Start waits for gathering questions and up to 10 s of host lines.
const START_TIMEOUT_MS = 45_000;

export const getBrainTrustProfile = async (): Promise<ApiResult<BrainTrustProfile>> =>
  apiRequest<BrainTrustProfile>('get', '/brain-trust/profile');

export const saveBrainTrustProfile = async (
  profile: Pick<BrainTrustProfile, 'nickname' | 'interests' | 'blockedTopics' | 'difficulty'>
): Promise<ApiResult<BrainTrustProfile>> => apiRequest<BrainTrustProfile>('put', '/brain-trust/profile', profile);

export const listBrainTrustPresets = async (): Promise<ApiResult<{ presets: BrainTrustPreset[] }>> =>
  apiRequest<{ presets: BrainTrustPreset[] }>('get', '/brain-trust/presets');

export const createBrainTrustPreset = async (
  name: string,
  settings: BrainTrustSettings
): Promise<ApiResult<BrainTrustPreset>> => apiRequest<BrainTrustPreset>('post', '/brain-trust/presets', { name, settings });

export const deleteBrainTrustPreset = async (presetId: string): Promise<ApiResult<{ deleted: boolean }>> =>
  apiRequest<{ deleted: boolean }>('delete', `/brain-trust/presets/${presetId}`);

export const listBrainTrustGames = async (): Promise<ApiResult<{ games: BrainTrustGame[] }>> =>
  apiRequest<{ games: BrainTrustGame[] }>('get', '/brain-trust/games');

export const createBrainTrustGame = async (input: {
  settings: BrainTrustSettings;
  displayName?: string;
}): Promise<ApiResult<BrainTrustGame>> => apiRequest<BrainTrustGame>('post', '/brain-trust/games', input);

export const joinBrainTrustGame = async (input: BrainTrustJoinInput): Promise<ApiResult<BrainTrustGame>> =>
  apiRequest<BrainTrustGame>('post', '/brain-trust/games/join', { ...input, locksIn: true });

export const listBrainTrustSeats = async (code: string): Promise<ApiResult<BrainTrustSeats>> =>
  apiRequest<BrainTrustSeats>('get', `/brain-trust/games/seats/${encodeURIComponent(code)}`);

export const getBrainTrustGame = async (gameId: string): Promise<ApiResult<BrainTrustGame>> =>
  apiRequest<BrainTrustGame>('get', `/brain-trust/games/${gameId}`);

export const leaveBrainTrustGame = async (gameId: string): Promise<ApiResult<{ left: boolean }>> =>
  apiRequest<{ left: boolean }>('post', `/brain-trust/games/${gameId}/leave`);

export const startBrainTrustGame = async (gameId: string): Promise<ApiResult<BrainTrustGame>> =>
  apiRequest<BrainTrustGame>('post', `/brain-trust/games/${gameId}/start`, {}, START_TIMEOUT_MS);

export const answerBrainTrustQuestion = async (
  gameId: string,
  round: number,
  index: number,
  response: BrainTrustResponse,
  elapsedMs: number
): Promise<ApiResult<{ accepted: boolean; choice: number; ms: number }>> =>
  apiRequest('post', `/brain-trust/games/${gameId}/answer`, { round, index, ...response, elapsedMs });

export const wagerBrainTrustQuestion = async (gameId: string, round: number, index: number, amount: number): Promise<ApiResult<unknown>> =>
  apiRequest('post', `/brain-trust/games/${gameId}/wager`, { round, index, amount });

export const advanceBrainTrustGame = async (
  gameId: string
): Promise<ApiResult<{ advanced: boolean; game: BrainTrustGame }>> =>
  apiRequest('post', `/brain-trust/games/${gameId}/advance`);

export const controlBrainTrustGame = async (
  gameId: string,
  action: BrainTrustControlAction,
  userId?: string
): Promise<ApiResult<BrainTrustGame>> =>
  apiRequest<BrainTrustGame>('post', `/brain-trust/games/${gameId}/control`, { action, userId });

export const rateBrainTrustQuestion = async (
  gameId: string,
  round: number,
  index: number,
  rating: BrainTrustRating
): Promise<ApiResult<{ rated: boolean }>> =>
  apiRequest('post', `/brain-trust/games/${gameId}/rate`, { round, index, rating });

export const voteBrainTrustDebate = async (gameId: string, card: string, side: 0 | 1): Promise<ApiResult<{ voted: boolean }>> =>
  apiRequest('post', `/brain-trust/games/${gameId}/debate`, { card, side });

export const voteBrainTrustAgain = async (gameId: string, isIn: boolean): Promise<ApiResult<BrainTrustGame>> =>
  apiRequest<BrainTrustGame>('post', `/brain-trust/games/${gameId}/again`, { in: isIn });

// Makes the vote to play again wait while the host changes the settings.
export const holdBrainTrustAgain = async (gameId: string, held: boolean): Promise<ApiResult<BrainTrustGame>> =>
  apiRequest<BrainTrustGame>('post', `/brain-trust/games/${gameId}/again`, { held });

export const rematchBrainTrustGame = async (
  gameId: string,
  settings?: BrainTrustSettings
): Promise<ApiResult<BrainTrustGame>> =>
  apiRequest<BrainTrustGame>('post', `/brain-trust/games/${gameId}/rematch`, settings ? { settings } : undefined);

export const updateBrainTrustInterests = async (
  gameId: string,
  interests: string[]
): Promise<ApiResult<BrainTrustGame>> =>
  apiRequest<BrainTrustGame>('put', `/brain-trust/games/${gameId}/interests`, { interests });

export const setBrainTrustEditing = async (gameId: string, editing: boolean): Promise<ApiResult<BrainTrustGame>> =>
  apiRequest<BrainTrustGame>('put', `/brain-trust/games/${gameId}/editing`, { editing });

export const lockInBrainTrust = async (gameId: string): Promise<ApiResult<BrainTrustGame>> =>
  apiRequest<BrainTrustGame>('put', `/brain-trust/games/${gameId}/locked`);

export const voteBrainTrustDiscard = async (gameId: string, isFor: boolean): Promise<ApiResult<BrainTrustGame>> =>
  apiRequest<BrainTrustGame>('post', `/brain-trust/games/${gameId}/discard`, { in: isFor });

export const updateBrainTrustName = async (gameId: string, displayName: string): Promise<ApiResult<BrainTrustGame>> =>
  apiRequest<BrainTrustGame>('put', `/brain-trust/games/${gameId}/name`, { displayName });

export const updateBrainTrustAvatar = async (
  gameId: string,
  pick: { avatar?: string; avatarColor?: string }
): Promise<ApiResult<BrainTrustGame>> =>
  apiRequest<BrainTrustGame>('put', `/brain-trust/games/${gameId}/avatar`, pick);

export const brainTrustQrSvg = async (url: string): Promise<string> =>
  QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' });
