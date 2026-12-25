'use server';

import { deleteRequest, getRequest, patchRequest, postRequest, putRequest } from '@/api/client';
import type { BuzzedGame, BuzzedGrade, BuzzedLook, BuzzResponse, CreateBuzzedGameInput } from '@/types/buzzed';

interface ListGamesResponse {
  games: BuzzedGame[];
}

interface ServerTimeResponse {
  now: number;
}

export const listBuzzedGames = async (): Promise<BuzzedGame[]> => {
  const response = await getRequest<ListGamesResponse>('/buzzed/games');
  return response?.games ?? [];
};

export const getBuzzedGame = async (gameId: string): Promise<BuzzedGame | undefined> =>
  getRequest<BuzzedGame>(`/buzzed/games/${gameId}`);

export const lookupBuzzedGameByCode = async (code: string): Promise<BuzzedGame | undefined> =>
  getRequest<BuzzedGame>(`/buzzed/games/join-code/${encodeURIComponent(code)}`);

export const createBuzzedGame = async (input: CreateBuzzedGameInput): Promise<BuzzedGame> =>
  postRequest<CreateBuzzedGameInput, BuzzedGame>('/buzzed/games', input);

// `displayName` is a guest's typed name; accounts leave it out and play under their account name.
export const joinBuzzedGameByCode = async (
  code: string,
  look: BuzzedLook,
  displayName?: string
): Promise<BuzzedGame> =>
  postRequest<BuzzedLook & { code: string; displayName?: string }, BuzzedGame>('/buzzed/games/join-by-code', {
    code,
    ...look,
    displayName
  });

export const joinBuzzedGame = async (gameId: string, look: BuzzedLook, displayName?: string): Promise<BuzzedGame> =>
  postRequest<BuzzedLook & { displayName?: string }, BuzzedGame>(`/buzzed/games/${gameId}/join`, {
    ...look,
    displayName
  });

export const updateBuzzedLook = async (gameId: string, look: BuzzedLook): Promise<BuzzedGame> =>
  putRequest<BuzzedLook, BuzzedGame>(`/buzzed/games/${gameId}/look`, look);

export const setBuzzedScreen = async (gameId: string, tv: boolean): Promise<BuzzedGame> =>
  putRequest<{ tv: boolean }, BuzzedGame>(`/buzzed/games/${gameId}/screen`, { tv });

export const updateBuzzedGame = async (
  gameId: string,
  updates: CreateBuzzedGameInput
): Promise<BuzzedGame> => patchRequest<CreateBuzzedGameInput, BuzzedGame>(`/buzzed/games/${gameId}`, updates);

export const startBuzzedGame = async (gameId: string): Promise<BuzzedGame> =>
  postRequest<object, BuzzedGame>(`/buzzed/games/${gameId}/start`, {});

export const pauseBuzzedGame = async (gameId: string): Promise<BuzzedGame> =>
  postRequest<object, BuzzedGame>(`/buzzed/games/${gameId}/pause`, {});

export const resumeBuzzedGame = async (gameId: string): Promise<BuzzedGame> =>
  postRequest<object, BuzzedGame>(`/buzzed/games/${gameId}/resume`, {});

export const completeBuzzedGame = async (gameId: string): Promise<BuzzedGame> =>
  postRequest<object, BuzzedGame>(`/buzzed/games/${gameId}/complete`, {});

export const deleteBuzzedGame = async (gameId: string): Promise<void> =>
  deleteRequest(`/buzzed/games/${gameId}`);

export const buzzBuzzedGame = async (
  gameId: string,
  questionIndex: number,
  tappedAt?: number
): Promise<BuzzResponse> =>
  postRequest<{ questionIndex: number; tappedAt?: number }, BuzzResponse>(`/buzzed/games/${gameId}/buzz`, {
    questionIndex,
    tappedAt
  });

// Closes the answering window: resumes the video and arms the next question. Idempotent — the host's
// "Resume now" and whichever client notices the window has elapsed (`expired`) both call it.
export const advanceBuzzedQuestion = async (gameId: string, expired: boolean): Promise<BuzzedGame> =>
  postRequest<{ expired: boolean }, BuzzedGame>(`/buzzed/games/${gameId}/advance`, { expired });

export const gradeBuzzedRingIn = async (
  gameId: string,
  questionIndex: number,
  grade: BuzzedGrade
): Promise<BuzzedGame> =>
  postRequest<{ questionIndex: number; grade: BuzzedGrade }, BuzzedGame>(`/buzzed/games/${gameId}/grade`, {
    questionIndex,
    grade
  });

export const leaveBuzzedRoster = async (gameId: string): Promise<void> =>
  deleteRequest(`/buzzed/games/${gameId}/players/me`);

export const setBuzzedVideo = async (
  gameId: string,
  videoId: string,
  videoTitle?: string
): Promise<BuzzedGame> =>
  putRequest<{ videoId: string; videoTitle?: string }, BuzzedGame>(`/buzzed/games/${gameId}/video`, {
    videoId,
    videoTitle
  });

export const setBuzzedPlayback = async (
  gameId: string,
  playing: boolean,
  positionSec: number
): Promise<BuzzedGame> =>
  putRequest<{ playing: boolean; positionSec: number }, BuzzedGame>(`/buzzed/games/${gameId}/playback`, {
    playing,
    positionSec
  });

export const getBuzzedServerTime = async (): Promise<number | undefined> => {
  const response = await getRequest<ServerTimeResponse>('/buzzed/time');
  return response?.now;
};
