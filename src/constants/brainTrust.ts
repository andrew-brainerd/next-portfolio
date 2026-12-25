import type {
  BrainTrustColors,
  BrainTrustHost,
  BrainTrustHostStyle,
  BrainTrustMusic,
  BrainTrustMusicTrack,
  BrainTrustSettings,
  BrainTrustSfx
} from '@/types/brainTrust';

export const brainTrustChannelName = (gameId: string) => `brain-trust-game-${gameId}`;

export const BRAIN_TRUST_UPDATED = 'brainTrustUpdated';
export const BRAIN_TRUST_ANSWER_COUNT = 'brainTrustAnswerCount';
export const BRAIN_TRUST_PREP = 'brainTrustPrep';
export const BRAIN_TRUST_HOST = 'brainTrustHost';
export const BRAIN_TRUST_DEBATE = 'brainTrustDebate';

// Matches brainerd-api BRAIN_TRUST_CATEGORIES: the general mix and its fallback pool.
export const BRAIN_TRUST_CATEGORIES = [
  { id: 'general-knowledge', label: 'General knowledge' },
  { id: 'science', label: 'Science' },
  { id: 'geography', label: 'Geography' },
  { id: 'history', label: 'History' },
  { id: 'movies', label: 'Movies' },
  { id: 'television', label: 'Television' },
  { id: 'music', label: 'Music' },
  { id: 'books-and-literature', label: 'Books and literature' },
  { id: 'art', label: 'Art' },
  { id: 'sports', label: 'Sports' },
  { id: 'food-and-drink', label: 'Food and drink' },
  { id: 'animals-and-nature', label: 'Animals and nature' },
  { id: 'video-games', label: 'Video games' },
  { id: 'anime', label: 'Anime' },
  { id: 'cartoons-and-kids-tv', label: "Cartoons and kids' TV" },
  { id: 'mythology-and-legends', label: 'Mythology and legends' },
  { id: 'space', label: 'Space' },
  { id: 'technology-and-the-internet', label: 'Technology and the internet' },
  { id: 'words-and-language', label: 'Words and language' }
] as const;
export const BRAIN_TRUST_CATEGORY_IDS: string[] = BRAIN_TRUST_CATEGORIES.map(c => c.id);

// Tappable ideas under the phone's topic box (spec TH-10). Matches brain-trust-app topic_box.gd.
export const BRAIN_TRUST_TOPIC_IDEAS = [
  'Movies',
  'Video games',
  'Food and drink',
  'Music',
  'Sports',
  'Animals and nature',
  'Space',
  'History',
  'Television',
  'Mythology and legends'
];
export const BRAIN_TRUST_TOPIC_IDEAS_SHOWN = 6;

export const BRAIN_TRUST_COLORS: { value: BrainTrustColors; label: string }[] = [
  { value: 'studio', label: 'Studio' },
  { value: 'jewel', label: 'Jewel tones' },
  { value: 'arcade', label: 'Arcade' },
  { value: 'sunset', label: 'Sunset' },
  { value: 'forest', label: 'Forest' }
];

// Matches brainerd-api DEFAULT_BRAIN_TRUST_SETTINGS.
export const DEFAULT_BRAIN_TRUST_SETTINGS: BrainTrustSettings = {
  gameType: 'classic',
  rounds: 3,
  questionsPerRound: 5,
  topicMix: 'blend',
  partyTopics: [],
  difficulty: 'medium',
  timerSec: 20,
  scoring: 'flat',
  formats: ['multiple_choice', 'true_false', 'select_all', 'ordering', 'closest_number', 'odd_one_out'],
  host: 'm',
  hostStyle: 'classic',
  voice: true,
  familyFriendly: true,
  animals: 'sticker',
  colors: 'studio',
  homeTurf: false,
  categories: BRAIN_TRUST_CATEGORY_IDS
};

// Rounds each game type starts from; five is one of each theme.
export const BRAIN_TRUST_TYPE_ROUNDS = { classic: 3, themed: 5 };

export const BRAIN_TRUST_LIMITS = {
  rounds: { min: 1, max: 10 },
  questionsPerRound: { min: 1, max: 15 },
  timerSec: { min: 10, max: 60 },
  partyTopics: 10,
  interests: 20,
  guestInterests: 5,
  topicLength: 60,
  hostPrompt: 200,
  typedAnswer: 60,
  displayName: 30,
  joinCode: 10
};

// The animals players pick from, each with its usual color: public/brain-trust/faces/<id>.webp, and cartoon/<id>.webp for
// the cartoon style.
export const BRAIN_TRUST_AVATARS: { id: string; label: string; color: string; fur: string }[] = [
  { id: 'fox', label: 'Fox', color: 'teal', fur: '#f37121' },
  { id: 'owl', label: 'Owl', color: 'amber', fur: '#7a5138' },
  { id: 'panda', label: 'Panda', color: 'coral', fur: '#f4ece2' },
  { id: 'frog', label: 'Frog', color: 'sand', fur: '#8fc455' },
  { id: 'penguin', label: 'Penguin', color: 'sky', fur: '#4f5468' },
  { id: 'axolotl', label: 'Axolotl', color: 'indigo', fur: '#f9b5bd' },
  { id: 'bunny', label: 'Bunny', color: 'rose', fur: '#f3dcc0' },
  { id: 'raccoon', label: 'Raccoon', color: 'mint', fur: '#9a908f' },
  { id: 'corgi', label: 'Corgi', color: 'blue', fur: '#f3993e' },
  { id: 'cat', label: 'Cat', color: 'lavender', fur: '#3a3640' },
  { id: 'duck', label: 'Duck', color: 'teal', fur: '#fcd059' },
  { id: 'octopus', label: 'Octopus', color: 'amber', fur: '#9e6ab9' },
  { id: 'jellyfish', label: 'Jellyfish', color: 'lavender', fur: '#54bffa' },
  { id: 'monkey', label: 'Monkey', color: 'lime', fur: '#b0744c' },
  { id: 'lion', label: 'Lion', color: 'purple', fur: '#b8521c' },
  { id: 'otter', label: 'Otter', color: 'mint', fur: '#9f6b52' }
];

export const BRAIN_TRUST_AVATAR_RING = '#fff6e3';

// The colors that go behind an animal, the same as the TV and phone apps.
export const BRAIN_TRUST_AVATAR_COLORS: { id: string; label: string; value: string }[] = [
  { id: 'coral', label: 'Coral', value: '#ff7a66' },
  { id: 'amber', label: 'Amber', value: '#f2b84b' },
  { id: 'sand', label: 'Sand', value: '#f5d9a0' },
  { id: 'lime', label: 'Lime', value: '#a8d86e' },
  { id: 'mint', label: 'Mint', value: '#8fd0b0' },
  { id: 'teal', label: 'Teal', value: '#1f9a95' },
  { id: 'sky', label: 'Sky blue', value: '#7cc4f0' },
  { id: 'blue', label: 'Blue', value: '#3f78d8' },
  { id: 'indigo', label: 'Indigo', value: '#5b4bb5' },
  { id: 'purple', label: 'Purple', value: '#7a3fa0' },
  { id: 'lavender', label: 'Lavender', value: '#bfa8f3' },
  { id: 'rose', label: 'Rose', value: '#d9668f' }
];

export const BRAIN_TRUST_HOST_STYLES: { value: BrainTrustHostStyle; label: string }[] = [
  { value: 'classic', label: 'Game-show classic' },
  { value: 'dry', label: 'Dry and sarcastic' },
  { value: 'cheer', label: 'Wholesome cheerleader' },
  { value: 'noir', label: 'Noir narrator' },
  { value: 'custom', label: 'Custom…' }
];

// Every frame shares one stage; only the host differs, so frames swap without the stage moving.
// Effects and music on the TV. Levels are per-file gains that even out the picked takes, capped so no
// take peaks above -1 dBFS (join and correct come out a little under the others).
export const BRAIN_TRUST_SFX_LEVELS: Record<BrainTrustSfx, number> = {
  join: 11.75,
  round: 0.89,
  question: 0.89,
  lock: 5.12,
  timesup: 0.92,
  correct: 2.29,
  drumroll: 0.44,
  winner: 0.67
};
export const BRAIN_TRUST_MUSIC_LEVELS: Record<BrainTrustMusic, number> = { lobby: 0.35, thinking: 0.5, outro: 0.5 };
// Each track's own gain evens out the takes; tailS is the fade-out skipped so a loop crossfades into the
// next pass. A track with several takes plays one of them for the whole game (brainTrustTrackIndex).
export const BRAIN_TRUST_MUSIC_TRACKS: Record<BrainTrustMusic, BrainTrustMusicTrack[]> = {
  lobby: [
    { file: 'music-lobby-1', gain: 0.8, tailS: 1.5 },
    { file: 'music-lobby-2', gain: 0.96, tailS: 2 }
  ],
  thinking: [{ file: 'music-thinking-loop', gain: 1.13, tailS: 0, loopS: [6.1, 27.91601] }],
  outro: [{ file: 'music-outro', gain: 0.98, tailS: 0 }]
};
export const BRAIN_TRUST_MUSIC_CROSSFADE_S = 1.5;
// Music level while the host is talking, relative to its normal level.
export const BRAIN_TRUST_MUSIC_DUCK = 0.4;
// The outro starts once the winner fanfare has had its moment.
export const BRAIN_TRUST_OUTRO_DELAY_MS = 3500;
export const brainTrustSfxUrl = (sfx: BrainTrustSfx) => `/brain-trust/audio/${sfx}.mp3`;
export const brainTrustMusicUrl = (file: string) => `/brain-trust/audio/${file}.mp3`;

export const BRAIN_TRUST_HOST_FRAMES = ['idle', 'talk', 'blink', 'cheer', 'wince'] as const;
export const BRAIN_TRUST_HOSTS: { value: BrainTrustHost; label: string }[] = [
  { value: 'm', label: 'Host M' },
  { value: 'f', label: 'Host F' },
  { value: 'b', label: 'Host B' }
];
export const brainTrustHostArt = (host: BrainTrustHost, frame: (typeof BRAIN_TRUST_HOST_FRAMES)[number]) =>
  `/brain-trust/host-${host}-${frame}.webp`;

export const BRAIN_TRUST_CHOICE_LABELS = ['A', 'B', 'C', 'D'];

// Phones switch phase this long before the TV (spec TH-09).
export const BRAIN_TRUST_PHONE_SHOW_EARLY_MS = 100;
// A wrong clock can't hold a screen back longer than this.
export const BRAIN_TRUST_MAX_SHOW_WAIT_MS = 1000;

// Phones wait this long past a deadline before advancing, so the TV normally goes first.
// How often a phone waiting to come back checks for a pause.
export const BRAIN_TRUST_SEAT_POLL_MS = 3_000;
export const BRAIN_TRUST_PHONE_ADVANCE_DELAY_MS = 1500;

export const BRAIN_TRUST_GUEST_NAME_KEY = 'brainTrustGuestName';
export const BRAIN_TRUST_AVATAR_KEY = 'brainTrustAvatar';
export const BRAIN_TRUST_AVATAR_COLOR_KEY = 'brainTrustAvatarColor';
