import type { BrainTrustTheme } from '@/types/brainTrust';

// One colour per answer, shared by the TV slots and the phone buttons so the room can match them.
export const CHOICE_BG = ['bg-bt-choice-1', 'bg-bt-choice-2', 'bg-bt-choice-3', 'bg-bt-choice-4'];
// Each themed round's color.
export const THEME_TILE: Record<BrainTrustTheme, string> = {
  warm_up: 'bg-bt-choice-1 text-bt-ink-1',
  blitz: 'bg-bt-choice-2 text-bt-ink-2',
  odd_one_out: 'bg-bt-choice-4 text-bt-ink-4',
  best_guess: 'bg-bt-right text-bt-night',
  all_in: 'bg-bt-gold text-bt-night'
};
export const CHOICE_TEXT = ['text-bt-ink-1', 'text-bt-ink-2', 'text-bt-ink-3', 'text-bt-ink-4'];
