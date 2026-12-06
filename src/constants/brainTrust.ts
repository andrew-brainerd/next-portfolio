import type { BrainTrustHostStyle, BrainTrustSettings } from '@/types/brainTrust';

export const brainTrustChannelName = (gameId: string) => `brain-trust-game-${gameId}`;

export const BRAIN_TRUST_UPDATED = 'brainTrustUpdated';
export const BRAIN_TRUST_ANSWER_COUNT = 'brainTrustAnswerCount';
export const BRAIN_TRUST_PREP = 'brainTrustPrep';
export const BRAIN_TRUST_HOST = 'brainTrustHost';

// Matches brainerd-api DEFAULT_BRAIN_TRUST_SETTINGS.
export const DEFAULT_BRAIN_TRUST_SETTINGS: BrainTrustSettings = {
  rounds: 3,
  questionsPerRound: 5,
  topicMix: 'blend',
  partyTopics: [],
  difficulty: 'medium',
  timerSec: 20,
  scoring: 'speed',
  formats: ['multiple_choice', 'true_false', 'select_all', 'ordering', 'type_in', 'closest_number', 'odd_one_out'],
  host: 'm',
  hostStyle: 'classic',
  voice: true,
  familyFriendly: true,
  homeTurf: false
};

export const BRAIN_TRUST_LIMITS = {
  rounds: { min: 1, max: 10 },
  questionsPerRound: { min: 1, max: 15 },
  timerSec: { min: 10, max: 60 },
  partyTopics: 10,
  interests: 20,
  guestInterests: 3,
  topicLength: 60,
  hostPrompt: 200,
  typedAnswer: 60,
  displayName: 30,
  joinCode: 10
};

export const BRAIN_TRUST_HOST_STYLES: { value: BrainTrustHostStyle; label: string }[] = [
  { value: 'classic', label: 'Game-show classic' },
  { value: 'dry', label: 'Dry and sarcastic' },
  { value: 'cheer', label: 'Wholesome cheerleader' },
  { value: 'noir', label: 'Noir narrator' },
  { value: 'custom', label: 'Custom…' }
];

// Every frame shares one stage; only the host differs, so frames swap without the stage moving.
export const BRAIN_TRUST_HOST_FRAMES = ['idle', 'talk', 'blink', 'cheer', 'wince'] as const;
export const brainTrustHostArt = (host: 'm' | 'f', frame: (typeof BRAIN_TRUST_HOST_FRAMES)[number]) =>
  `/brain-trust/host-${host}-${frame}.webp`;

export const BRAIN_TRUST_CHOICE_LABELS = ['A', 'B', 'C', 'D'];

// Phones wait this long past a deadline before advancing, so the TV normally goes first.
export const BRAIN_TRUST_PHONE_ADVANCE_DELAY_MS = 1500;
