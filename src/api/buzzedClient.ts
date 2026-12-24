'use client';

import { advanceBuzzedQuestion, buzzBuzzedGame, getBuzzedServerTime } from '@/api/buzzed';
import { brainerdDirectGet, brainerdDirectPost, canCallBrainerdDirectly } from '@/utils/brainerdDirect';
import type { BuzzResponse, BuzzedGame } from '@/types/buzzed';

// The calls on the interactive path. The extra Next hop lands BEFORE the server can record the
// ring-in order, so it delays the buzzer and — via the fan-out — everyone else's pause.
// Both fall back to the server action if the session cookie isn't readable: slower, never broken.

export const serverTimeNow = async (): Promise<number | undefined> => {
  if (canCallBrainerdDirectly()) return (await brainerdDirectGet<{ now: number }>('/buzzed/time')).now;

  return getBuzzedServerTime();
};

// `tappedAt` is the tap on the server's clock; the server ranks buzzes by it.
export const buzzNow = async (gameId: string, questionIndex: number, tappedAt?: number): Promise<BuzzResponse> => {
  if (canCallBrainerdDirectly()) {
    return brainerdDirectPost<BuzzResponse>(`/buzzed/games/${gameId}/buzz`, { questionIndex, tappedAt });
  }

  return buzzBuzzedGame(gameId, questionIndex, tappedAt);
};

// `expired` marks a timer, which the server refuses while the window still has time on it.
export const advanceNow = async (gameId: string, expired: boolean): Promise<BuzzedGame> => {
  if (canCallBrainerdDirectly()) {
    return brainerdDirectPost<BuzzedGame>(`/buzzed/games/${gameId}/advance`, { expired });
  }

  return advanceBuzzedQuestion(gameId, expired);
};
