'use client';

import { advanceBrainTrustGame, answerBrainTrustQuestion, getBrainTrustGame } from '@/api/brainTrust';
import { brainerdDirectGet, brainerdDirectPost, canCallBrainerdDirectly } from '@/utils/brainerdDirect';
import type { ApiResult } from '@/types/api';
import type { BrainTrustGame, BrainTrustResponse } from '@/types/brainTrust';

// Answers are timed on the server from receipt, so they skip the Next server-action hop when the session
// cookie is readable (see utils/brainerdDirect.ts), and fall back to the server action otherwise.

export const answerNow = async (
  gameId: string,
  round: number,
  index: number,
  response: BrainTrustResponse,
  elapsedMs: number
): Promise<boolean> => {
  if (canCallBrainerdDirectly()) {
    try {
      await brainerdDirectPost(`/brain-trust/games/${gameId}/answer`, { round, index, ...response, elapsedMs });
      return true;
    } catch {
      return false;
    }
  }
  return (await answerBrainTrustQuestion(gameId, round, index, response, elapsedMs)).ok;
};

// Server actions run one at a time, so a refetch through one can wait behind an answer or a topic edit.
export const fetchGameNow = async (gameId: string): Promise<ApiResult<BrainTrustGame>> => {
  if (canCallBrainerdDirectly()) {
    try {
      return { ok: true, data: await brainerdDirectGet<BrainTrustGame>(`/brain-trust/games/${gameId}`) };
    } catch {
      // The server action reports the real error, and refreshes an expired session.
    }
  }
  return getBrainTrustGame(gameId);
};

export const advanceNow = async (gameId: string): Promise<void> => {
  if (canCallBrainerdDirectly()) {
    await brainerdDirectPost(`/brain-trust/games/${gameId}/advance`, {}).catch(() => undefined);
    return;
  }
  await advanceBrainTrustGame(gameId);
};
