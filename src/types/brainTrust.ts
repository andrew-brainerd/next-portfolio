// Mirrors brainerd-api src/types/brainTrust.ts (public shapes only).

export type BrainTrustDifficulty = 'easy' | 'medium' | 'hard';
export type BrainTrustDifficultySetting = BrainTrustDifficulty | 'adaptive';
export type BrainTrustFormat =
  | 'multiple_choice'
  | 'true_false'
  | 'select_all'
  | 'ordering'
  | 'type_in'
  | 'closest_number'
  | 'odd_one_out';
export type BrainTrustScoring = 'flat' | 'speed';
export type BrainTrustTopicMix = 'players' | 'party' | 'blend';
export type BrainTrustHost = 'm' | 'f' | 'b';
export type BrainTrustHostPose = 'idle' | 'cheer' | 'wince';
export type BrainTrustHostStyle = 'classic' | 'dry' | 'cheer' | 'noir' | 'custom';
export type BrainTrustHostMouth = 'rest' | 'A' | 'E' | 'O' | 'U' | 'grin' | 'frown' | 'smile';
export type BrainTrustHostEyes = 'open' | 'closed' | 'happy' | 'wince';

export interface BrainTrustHostFace {
  mouth: BrainTrustHostMouth;
  eyes: BrainTrustHostEyes;
}

// Where the 3D host stands on the 1280x720 stage art, and the model heights that line up with it.
export interface BrainTrustHostFraming {
  stageWidthPx: number;
  stageHeightPx: number;
  hostCentrePx: number;
  headTopPx: number;
  podiumTopPx: number;
  headTopM: number;
  podiumTopM: number;
  fovDeg: number;
}

export interface BrainTrustCameraPlacement {
  position: [number, number, number];
  target: [number, number, number];
  distance: number;
}
export type BrainTrustInterestDepth = 'casual' | 'fan' | 'expert';
export type BrainTrustRating = 'up' | 'down' | 'wrong';
export type BrainTrustGameType = 'classic' | 'themed';

export type BrainTrustTheme = 'warm_up' | 'blitz' | 'odd_one_out' | 'best_guess' | 'all_in';

export type BrainTrustStatus = 'lobby' | 'intro' | 'wager' | 'reading' | 'question' | 'answer' | 'reveal' | 'scoreboard' | 'completed';

export interface BrainTrustInterest {
  label: string;
  depth: BrainTrustInterestDepth;
}

export interface BrainTrustProfile {
  userId: string;
  nickname?: string;
  interests: BrainTrustInterest[];
  blockedTopics: string[];
  difficulty: BrainTrustDifficulty;
  updatedAt: number;
}

// How the player animals are drawn.
export type BrainTrustAnimals = 'sticker' | 'cartoon';

// The game's color scheme: `data-bt-colors` in styles/index.css.
export type BrainTrustColors = 'studio' | 'jewel' | 'arcade' | 'sunset' | 'forest';

export interface BrainTrustSettings {
  // Themed gives each round its own question type and rule (spec TB-36).
  gameType?: BrainTrustGameType;
  rounds: number;
  questionsPerRound: number;
  topicMix: BrainTrustTopicMix;
  partyTopics: string[];
  difficulty: BrainTrustDifficultySetting;
  timerSec: number;
  scoring: BrainTrustScoring;
  formats: BrainTrustFormat[];
  host: BrainTrustHost;
  hostStyle: BrainTrustHostStyle;
  // The owner's own description of the host, used when hostStyle is 'custom'.
  hostPrompt?: string;
  voice: boolean;
  familyFriendly: boolean;
  animals: BrainTrustAnimals;
  colors: BrainTrustColors;
  // The targeted player scores more on their own question.
  homeTurf: boolean;
  // Category ids the general mix may use; never empty.
  categories: string[];
}

export interface BrainTrustPreset {
  id: string;
  ownerUserId: string;
  name: string;
  settings: BrainTrustSettings;
  createdAt: number;
}

export interface BrainTrustPlayer {
  userId: string;
  displayName: string;
  // Their animal, one of BRAIN_TRUST_AVATARS and theirs alone in this game, and the color behind it.
  avatar?: string;
  avatarColor?: string;
  guest: boolean;
  interests: BrainTrustInterest[];
  // Their topics this family-friendly game won't use (TN-09); their profile keeps them.
  refusedInterests?: string[];
  // Has their topics open in the lobby, so the game waits (spec TK-20).
  editing?: boolean;
  // Hasn't locked in yet, so nothing is written for them (spec TK-22).
  picking?: boolean;
  joinedAt: number;
}

// What a player sends: the field matching the question's format.
export interface BrainTrustResponse {
  choice?: number;
  picks?: number[];
  text?: string;
  guess?: number;
}

export interface BrainTrustAnswer {
  // -1 for formats answered with picks, text or a guess.
  choice: number;
  // Pick all: the ticked choices. Put in order: the choices in the order given.
  picks?: number[];
  text?: string;
  guess?: number;
  ms: number;
  correct?: boolean;
  points?: number;
  // Included in the points: the bonus for right answers in a row.
  streak?: number;
  wager?: number;
}

export interface BrainTrustCursor {
  round: number;
  index: number;
  phaseStartedAt: number;
  phaseEndsAt: number;
}

export interface BrainTrustQuestion {
  key: string;
  round: number;
  index: number;
  topic: string;
  difficulty: BrainTrustDifficulty;
  format: BrainTrustFormat;
  targetUserId?: string;
  // A tie-breaker: only these tied players answer it, best of 3 first, then elimination (TM-07).
  tiebreakUserIds?: string[];
  tiebreak?: 'best_of' | 'elimination';
  // How long there is to answer, when it isn't the game's own timer.
  windowMs?: number;
  theme?: { id: BrainTrustTheme; name: string; rule: string };
  prompt: string;
  choices: string[];
  answerIndex?: number;
  explanation?: string;
  sourceUrl?: string;
  // The host reading the question; sent during the intro and the reading.
  audioUrl?: string;
  // Sent once revealed, by format.
  answerIndices?: number[];
  answerOrder?: number[];
  orderValues?: string[];
  answerText?: string;
  answerNumber?: number;
  unit?: string;
  // Odd one out: what the other three share.
  link?: string;
}

export interface BrainTrustPrep {
  running: boolean;
  needed: number;
  ready: number;
  updatedAt: number;
  failed?: boolean;
  topics?: { topic: string; needed: number; ready: number }[];
}

export type BrainTrustSfx =
  | 'join'
  | 'round'
  | 'question'
  | 'lock'
  | 'timesup'
  | 'correct'
  | 'drumroll'
  | 'winner';

export type BrainTrustMusic = 'lobby' | 'thinking' | 'outro';

export interface BrainTrustMusicTrack {
  file: string;
  gain: number;
  tailS: number;
  // Beat-matched start and end, in seconds, for a track that loops without a crossfade.
  loopS?: [number, number];
}

export interface BrainTrustCue {
  sfx: BrainTrustSfx;
  delayMs: number;
}

export interface BrainTrustPlayerSummary {
  userId: string;
  score: number;
  rank: number;
  correct: number;
  answered: number;
  fastestMs: number | null;
  bestTopic: string | null;
}

export interface BrainTrustRoomPlayer {
  userId: string;
  displayName: string;
  avatar?: string;
  avatarColor?: string;
  games: number;
  wins: number;
  points: number;
  bestScore: number | null;
  correct: number;
  answered: number;
  fastestMs: number | null;
}

export interface BrainTrustRoom {
  games: number;
  // Most wins first, then most points.
  players: BrainTrustRoomPlayer[];
}

export interface BrainTrustAgainVote {
  inUserIds: string[];
  waitingUserIds: string[];
  // The host is changing the settings, so the vote waits.
  held: boolean;
}

export interface BrainTrustGame {
  id: string;
  ownerUserId: string;
  joinCode: string;
  settings: BrainTrustSettings;
  status: BrainTrustStatus;
  players: BrainTrustPlayer[];
  scores: Record<string, number>;
  totalQuestions: number;
  current: BrainTrustCursor | null;
  // When screens should switch to this phase, on the server's clock (spec TH-09).
  showAt?: number;
  question: BrainTrustQuestion | null;
  answeredUserIds: string[];
  answers: Record<string, BrainTrustAnswer>;
  // All In: this player's bet and the most they can bet; while betting, answeredUserIds is who has bet.
  wager?: { mine?: number; max: number };
  paused: boolean;
  pausedRemainingMs?: number;
  prep?: BrainTrustPrep;
  hostLine: string | null;
  // The spoken hostLine, sent only in phases where the host talks.
  hostAudioUrl?: string;
  myRating?: BrainTrustRating;
  summary?: BrainTrustPlayerSummary[];
  rematch?: { gameId: string; joinCode: string };
  // The vote to play again on a finished game (spec TB-30).
  again?: BrainTrustAgainVote;
  // A lobby everyone voted for, starting by itself.
  autoStart?: boolean;
  // While paused: who voted to throw the game out, and how many votes it takes (spec TB-38).
  discard?: { userIds: string[]; needed: number };
  discarded?: boolean;
  // Totals over the games this room has played, a finished one included (spec TB-31).
  room?: BrainTrustRoom;
  // A tie no tie-breaker settled, decided on right answers then speed.
  winnerUserId?: string;
  // The either/or card while there is a wait in the lobby (spec TK-16) or a long pause (TB-29).
  debate?: BrainTrustDebate;
  // When a paused game's first card shows, until it does.
  debateAt?: number;
  seq: number;
  serverNow: number;
}

export interface BrainTrustJoinInput {
  code: string;
  displayName?: string;
  avatar?: string;
  avatarColor?: string;
  interests?: string[];
  // Coming back as this player, while the game is paused.
  seat?: string;
}

export interface BrainTrustSeats {
  paused: boolean;
  seats: Pick<BrainTrustPlayer, 'userId' | 'displayName' | 'avatar' | 'avatarColor'>[];
}

export interface BrainTrustStanding {
  player: BrainTrustPlayer;
  score: number;
  rank: number;
}

export type BrainTrustControlAction = 'pause' | 'resume' | 'skip' | 'kick' | 'end';

export interface BrainTrustDebate {
  id: string;
  a: string;
  b: string;
  // When the next card replaces this one.
  endsAt: number;
  // Votes for a, then b.
  counts: [number, number];
  // The viewer's side, once picked.
  mine?: 0 | 1;
}
