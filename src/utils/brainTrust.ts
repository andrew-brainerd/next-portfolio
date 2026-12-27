import { BRAIN_TRUST_LIMITS, BRAIN_TRUST_MAX_SHOW_WAIT_MS } from '@/constants/brainTrust';
import type {
  BrainTrustCue,
  BrainTrustGame,
  BrainTrustHostPose,
  BrainTrustMusic,
  BrainTrustPlayer,
  BrainTrustRoom,
  BrainTrustStanding
} from '@/types/brainTrust';

const TIMED: BrainTrustGame['status'][] = ['intro', 'wager', 'reading', 'question', 'answer', 'reveal', 'scoreboard'];

// During a question everyone having answered also ends the phase early.
export const advanceDue = (game: BrainTrustGame, now: number, delayMs = 0): boolean => {
  const at = game.current;
  if (!at || game.paused || !TIMED.includes(game.status)) return false;
  if ((game.status === 'question' || game.status === 'wager') && game.players.length > 0 && game.answeredUserIds.length >= game.players.length) {
    return true;
  }
  return now >= at.phaseEndsAt + delayMs;
};

// How long to hold `next` back so every screen changes phase together. News within a phase shows at once.
export const showDelay = (shown: BrainTrustGame | undefined, next: BrainTrustGame, now: number, earlyMs = 0): number => {
  if (!shown || next.showAt === undefined || next.paused) return 0;
  if (shown.status === next.status && shown.question?.key === next.question?.key) return 0;
  return Math.min(BRAIN_TRUST_MAX_SHOW_WAIT_MS, Math.max(0, next.showAt - earlyMs - now));
};

// Players' results and the question's points show from the reveal on; the answer beat before it shows only
// the right answer (spec TK-01).
export const resultsShown = (game: Pick<BrainTrustGame, 'status'>): boolean =>
  game.status === 'reveal' || game.status === 'scoreboard' || game.status === 'completed';

// The last regular round of a game with more than one; tie-breakers come after it (TN-01).
export const isFinalRound = (game: Pick<BrainTrustGame, 'settings' | 'current' | 'question'>): boolean =>
  game.settings.rounds > 1 && game.current?.round === game.settings.rounds - 1 && !game.question?.tiebreakUserIds;

export const remainingMs = (game: BrainTrustGame, now: number): number => {
  if (!game.current) return 0;
  if (game.paused) return game.pausedRemainingMs ?? 0;
  // A question opens a moment after the server moves to it (TN-08); its timer stays full until then.
  return Math.max(0, game.current.phaseEndsAt - Math.max(now, game.current.phaseStartedAt));
};

// A winner settled on right answers and speed ranks above anyone they tied with.
export const standings = (game: Pick<BrainTrustGame, 'players' | 'scores' | 'winnerUserId'>): BrainTrustStanding[] => {
  const winner = (userId: string) => Number(userId === game.winnerUserId);
  const ranked = [...game.players]
    .map(player => ({ player, score: game.scores[player.userId] ?? 0, rank: 0 }))
    .sort(
      (a, b) =>
        b.score - a.score || winner(b.player.userId) - winner(a.player.userId) || a.player.joinedAt - b.player.joinedAt
    );
  ranked.forEach((row, i) => {
    const prev = ranked[i - 1];
    row.rank = prev && prev.score === row.score && !winner(prev.player.userId) ? prev.rank : i + 1;
  });
  return ranked;
};

// Players answer every question except a tie-breaker they aren't tied in.
export const canAnswer = (game: Pick<BrainTrustGame, 'players' | 'question'>, userId: string): boolean =>
  game.players.some(p => p.userId === userId) &&
  (!game.question?.tiebreakUserIds || game.question.tiebreakUserIds.includes(userId));

export const playerName = (game: Pick<BrainTrustGame, 'players'>, userId?: string): string | undefined =>
  game.players.find(p => p.userId === userId)?.displayName;

// Who picked each choice, once answers are revealed.
export const pickersByChoice = (game: Pick<BrainTrustGame, 'players' | 'answers'>, choiceCount: number) =>
  Array.from({ length: choiceCount }, (_, choice) =>
    game.players.filter((p: BrainTrustPlayer) => game.answers[p.userId]?.choice === choice)
  );

export const normalizeJoinCode = (raw: string): string =>
  raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, BRAIN_TRUST_LIMITS.joinCode);

export const parseTopics = (text: string, max: number): string[] => {
  const seen = new Set<string>();
  const topics: string[] = [];
  for (const part of text.split(/[,\n]/)) {
    const topic = part.replace(/\s+/g, ' ').trim().slice(0, BRAIN_TRUST_LIMITS.topicLength);
    const key = topic.toLowerCase();
    if (!topic || seen.has(key)) continue;
    seen.add(key);
    topics.push(topic);
    if (topics.length >= max) break;
  }
  return topics;
};

// The topic list with `text` put in at `index`: at the end to add, at a topic's place to change or clear it.
export const placeTopic = (topics: string[], index: number, text: string, max: number): string[] => {
  const seen = new Set<string>();
  return [...topics.slice(0, index), ...parseTopics(text, max), ...topics.slice(index + 1)]
    .filter(topic => {
      const key = topic.toLowerCase();
      return !seen.has(key) && seen.add(key);
    })
    .slice(0, max);
};

export const formatSeconds = (ms: number): string => `${(ms / 1000).toFixed(1)}s`;

export const formatPoints = (points: number): string => points.toLocaleString('en-US');

export const questionNumber = (game: Pick<BrainTrustGame, 'current' | 'settings'>): number =>
  game.current ? game.current.round * game.settings.questionsPerRound + game.current.index + 1 : 0;

export const phaseLabel = (game: Pick<BrainTrustGame, 'current' | 'settings' | 'question'>): string =>
  game.question?.tiebreakUserIds
    ? game.question.tiebreak === 'elimination'
      ? 'Tie-breaker · Sudden death'
      : `Tie-breaker · Question ${(game.current?.index ?? 0) + 1} of 3`
    : game.current && game.question?.theme
    ? `Round ${game.current.round + 1}: ${game.question.theme.name} · Question ${game.current.index + 1} of ${game.settings.questionsPerRound}`
    : game.current
    ? `Round ${game.current.round + 1} of ${game.settings.rounds} · Question ${game.current.index + 1} of ${game.settings.questionsPerRound}`
    : '';

// The same for a phone's narrow top bar.
export const shortPhaseLabel = (game: Pick<BrainTrustGame, 'current' | 'settings' | 'question'>): string =>
  game.current && game.question?.theme && !game.question.tiebreakUserIds
    ? `${game.question.theme.name} · ${game.current.index + 1}/${game.settings.questionsPerRound}`
    : phaseLabel(game);

// A themed round's title card shows with its first question.
export const opensTheme = (game: Pick<BrainTrustGame, 'status' | 'current' | 'question'>): boolean =>
  game.status === 'intro' && !!game.question?.theme && game.current?.index === 0;

// The bets offered as buttons: nothing, a quarter, half, and everything allowed.
export const betSteps = (max: number): number[] => [0, ...[0.25, 0.5].map(share => Math.round((max * share) / 50) * 50), max];

export const prepLabel = (game: Pick<BrainTrustGame, 'prep'>): string | undefined => {
  const prep = game.prep;
  if (!prep || prep.needed === 0) return undefined;
  if (prep.ready >= prep.needed) return 'Your questions are ready';
  if (prep.running) return `Writing your questions… ${prep.ready} of ${prep.needed} ready`;
  return prep.failed
    ? `Couldn't write new questions: ${prep.ready} of ${prep.needed} ready`
    : `${prep.ready} of ${prep.needed} fresh questions ready`;
};

// How a topic's questions are coming along in the lobby; undefined when they aren't planned.
export const topicStatus = (game: Pick<BrainTrustGame, 'prep'>, label: string): string | undefined => {
  const entry = game.prep?.topics?.find(t => t.topic.toLowerCase() === label.toLowerCase());
  if (!entry) return undefined;
  if (entry.ready >= entry.needed) return 'ready';
  if (game.prep!.running) return 'writing…';
  return entry.ready > 0 ? `${entry.ready} of ${entry.needed}` : 'none yet';
};

const nameList = (names: string[]) =>
  names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

// Who the lobby is waiting for while they pick topics (spec TK-20).
export const editorsLine = (game: Pick<BrainTrustGame, 'players'>): string | undefined => {
  const names = game.players.filter(p => p.editing).map(p => p.displayName);
  if (!names.length) return undefined;
  return `Waiting for ${nameList(names)} to finish picking topics…`;
};

// Who hasn't locked in yet; their questions aren't being written (spec TK-22).
export const pickingLine = (game: Pick<BrainTrustGame, 'players'>): string | undefined => {
  const names = game.players.filter(p => p.picking).map(p => p.displayName);
  return names.length ? `Waiting for ${nameList(names)} to lock in…` : undefined;
};

// How the vote to throw out a paused game stands (spec TB-38); undefined until someone votes.
export const discardLine = (game: Pick<BrainTrustGame, 'players' | 'discard'>): string | undefined => {
  const { userIds = [], needed = 0 } = game.discard ?? {};
  const names = game.players.filter(p => userIds.includes(p.userId)).map(p => p.displayName);
  if (!names.length) return undefined;
  const more = needed - names.length;
  return `${nameList(names)} voted to discard this game. ${more} more ${more === 1 ? 'vote' : 'votes'} needed.`;
};

// The topics still being written about, for the TV's lobby.
export const writingLine = (game: Pick<BrainTrustGame, 'prep'>): string | undefined => {
  const waiting = (game.prep?.topics ?? []).map(t => t.topic).filter(t => topicStatus(game, t) === 'writing…');
  if (!waiting.length) return undefined;
  const more = waiting.length > 3 ? ` and ${waiting.length - 3} more` : '';
  return `Writing about ${waiting.slice(0, 3).join(', ')}${more}…`;
};

// Cheers only when the whole room got it, and winces only when nobody did, matching the host's lines.
export const hostPose = (game: Pick<BrainTrustGame, 'status' | 'players' | 'answers'>): BrainTrustHostPose => {
  if (game.status === 'completed') return 'cheer';
  if (game.status !== 'reveal' || game.players.length === 0) return 'idle';
  const right = game.players.filter(p => game.answers[p.userId]?.correct).length;
  if (right === game.players.length) return 'cheer';
  return right === 0 ? 'wince' : 'idle';
};

type CueGame = Pick<BrainTrustGame, 'id' | 'status' | 'current' | 'players' | 'answeredUserIds' | 'answers'>;

// Effects for what changed between two views of the same game. A first view, or a different game, plays
// nothing, so a reload mid-game stays quiet.
export const brainTrustCues = (prev: CueGame | undefined, next: CueGame): BrainTrustCue[] => {
  if (!prev || prev.id !== next.id) return [];
  const cue = (sfx: BrainTrustCue['sfx'], delayMs = 0): BrainTrustCue => ({ sfx, delayMs });
  if (prev.status === next.status) {
    if (next.status === 'lobby' && next.players.length > prev.players.length) return [cue('join')];
    const sameQuestion = prev.current?.round === next.current?.round && prev.current?.index === next.current?.index;
    if ((next.status === 'question' || next.status === 'wager') && sameQuestion && next.answeredUserIds.length > prev.answeredUserIds.length) {
      return [cue('lock')];
    }
    return [];
  }
  switch (next.status) {
    case 'intro':
      return next.current?.index === 0 ? [cue('round')] : [];
    case 'reading':
      return [cue('question')];
    case 'question':
      // A question with no reading goes straight from the intro to the timer.
      return prev.status === 'intro' || prev.status === 'wager' ? [cue('question')] : [];
    case 'answer':
      return next.answeredUserIds.length < next.players.length ? [cue('timesup')] : [];
    case 'reveal':
      return next.players.some(p => next.answers[p.userId]?.correct) ? [cue('correct')] : [];
    case 'scoreboard':
      return [cue('drumroll')];
    case 'completed':
      return [cue('winner')];
    default:
      return [];
  }
};

// Which take of a multi-take track a game plays: fixed by the game id, so it never changes mid-game or on a
// reload, while different games get different takes.
export const brainTrustTrackIndex = (gameId: string, takes: number): number => {
  if (takes <= 1) return 0;
  let hash = 0;
  for (const ch of gameId) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return hash % takes;
};

// One loop runs from the first category card to the last scoreboard.
export const brainTrustMusic = (game: Pick<BrainTrustGame, 'status' | 'paused'>): BrainTrustMusic | null => {
  if (game.paused) return null;
  if (game.status === 'lobby') return 'lobby';
  if (game.status === 'completed') return 'outro';
  return 'thinking';
};

export const brainTrustJoinUrl = (origin: string, code: string): string => `${origin}/brain-trust/play/${code}`;

// Each side's share of a lobby debate, in whole percent; an even split before anyone picks.
export const debateSplit = (counts: [number, number]): [number, number] => {
  const total = counts[0] + counts[1];
  if (!total) return [50, 50];
  const a = Math.round((counts[0] / total) * 100);
  return [a, 100 - a];
};

// How the vote to play again is going (spec TB-30).
export const againLine = (game: Pick<BrainTrustGame, 'players' | 'again' | 'rematch'>): string => {
  if (!game.again || game.rematch) return '';
  const { inUserIds, waitingUserIds, held } = game.again;
  if (held) return 'The host is changing the settings for the next game.';
  if (!inUserIds.length) return "Play again? Once everyone's in, the next game starts by itself.";
  if (!waitingUserIds.length) return "Everyone's in! Setting up the next game…";
  const [first, second, ...rest] = waitingUserIds.map(id => playerName(game, id) ?? 'a player');
  const names = !second ? first : rest.length ? `${first} and ${rest.length + 1} others` : `${first} and ${second}`;
  return `${inUserIds.length} of ${inUserIds.length + waitingUserIds.length} in · waiting for ${names}`;
};

// A finished game's own scores say the same until the room has played twice.
export const hasRoom = (game: Pick<BrainTrustGame, 'room' | 'status'>): boolean =>
  (game.room?.games ?? 0) >= (game.status === 'completed' ? 2 : 1);

export const winsLabel = (wins: number): string => `${wins} win${wins === 1 ? '' : 's'}`;

export const roomTitle = (room: BrainTrustRoom): string =>
  `This room after ${room.games} game${room.games === 1 ? '' : 's'}`;

// The room's totals for a scoreboard; level on wins and points shares a rank.
export const roomRows = (room: BrainTrustRoom) => {
  const rows = room.players.map((player, i) => ({
    player,
    rank: i + 1,
    note: [
      `${player.correct} of ${player.answered} right`,
      `${formatPoints(player.points)} points`,
      ...(player.fastestMs === null ? [] : [`fastest ${formatSeconds(player.fastestMs)}`])
    ].join(' · ')
  }));
  rows.forEach((row, i) => {
    const prev = rows[i - 1];
    if (prev && prev.player.wins === row.player.wins && prev.player.points === row.player.points) row.rank = prev.rank;
  });
  return rows;
};
