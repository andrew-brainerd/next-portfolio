'use client';

import { advanceBrainTrustGame, answerBrainTrustQuestion } from '@/api/brainTrust';
import { brainerdDirectPost, canCallBrainerdDirectly } from '@/utils/brainerdDirect';

// Answers are timed on the server from receipt, so they skip the Next server-action hop when the session
// cookie is readable (see utils/brainerdDirect.ts), and fall back to the server action otherwise.

export const answerNow = async (gameId: string, round: number, index: number, choice: number): Promise<boolean> => {
  if (canCallBrainerdDirectly()) {
    try {
      await brainerdDirectPost(`/brain-trust/games/${gameId}/answer`, { round, index, choice });
      return true;
    } catch {
      return false;
    }
  }
  return (await answerBrainTrustQuestion(gameId, round, index, choice)).ok;
};

export const advanceNow = async (gameId: string): Promise<void> => {
  if (canCallBrainerdDirectly()) {
    await brainerdDirectPost(`/brain-trust/games/${gameId}/advance`, {}).catch(() => undefined);
    return;
  }
  await advanceBrainTrustGame(gameId);
};
