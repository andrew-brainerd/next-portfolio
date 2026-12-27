import { describe, expect, it } from 'vitest';

import { DEFAULT_BRAIN_TRUST_SETTINGS } from '@/constants/brainTrust';
import type { BrainTrustGame, BrainTrustPlayer } from '@/types/brainTrust';
import {
  debateSplit,
  discardLine,
  editorsLine,
  advanceDue,
  againLine,
  brainTrustCues,
  brainTrustMusic,
  brainTrustTrackIndex,
  canAnswer,
  hasRoom,
  hostPose,
  pickingLine,
  normalizeJoinCode,
  parseTopics,
  placeTopic,
  isFinalRound,
  betSteps,
  opensTheme,
  phaseLabel,
  shortPhaseLabel,
  pickersByChoice,
  prepLabel,
  topicStatus,
  writingLine,
  questionNumber,
  remainingMs,
  showDelay,
  resultsShown,
  roomRows,
  roomTitle,
  standings
} from '@/utils/brainTrust';

const player = (userId: string, joinedAt = 0): BrainTrustPlayer => ({
  userId,
  displayName: userId,
  guest: false,
  interests: [],
  joinedAt
});

const makeGame = (overrides: Partial<BrainTrustGame> = {}): BrainTrustGame => ({
  id: 'g1',
  ownerUserId: 'a',
  joinCode: 'ABCDE',
  settings: DEFAULT_BRAIN_TRUST_SETTINGS,
  status: 'question',
  players: [player('a', 1), player('b', 2)],
  scores: {},
  totalQuestions: 15,
  current: { round: 1, index: 2, phaseStartedAt: 0, phaseEndsAt: 20_000 },
  question: null,
  answeredUserIds: [],
  answers: {},
  paused: false,
  hostLine: null,
  seq: 3,
  serverNow: 0,
  ...overrides
});

describe('againLine', () => {
  const vote = (inUserIds: string[], waitingUserIds: string[], held = false) =>
    againLine(makeGame({ players: ['a', 'b', 'c', 'd'].map(id => player(id)), again: { inUserIds, waitingUserIds, held } }));

  it('says how the vote to play again is going', () => {
    expect(againLine(makeGame())).toBe('');
    expect(vote([], ['a', 'b'])).toContain("Once everyone's in");
    expect(vote(['a'], ['b'])).toBe('1 of 2 in · waiting for b');
    expect(vote(['a'], ['b', 'c'])).toBe('1 of 3 in · waiting for b and c');
    expect(vote(['a'], ['b', 'c', 'd'])).toBe('1 of 4 in · waiting for b and 2 others');
    expect(vote(['a', 'b'], [])).toContain("Everyone's in!");
    expect(vote(['a', 'b'], [], true)).toContain('changing the settings');
  });
});

describe('room stats', () => {
  const totals = (userId: string, wins: number, points: number, fastestMs: number | null = null) => ({
    userId,
    displayName: userId,
    games: 2,
    wins,
    points,
    bestScore: points,
    correct: 3,
    answered: 10,
    fastestMs
  });

  it('shares a rank only when level on wins and points', () => {
    const rows = roomRows({ games: 2, players: [totals('a', 1, 900, 2100), totals('b', 1, 900), totals('c', 1, 100)] });
    expect(rows.map(row => row.rank)).toEqual([1, 1, 3]);
    expect(rows[0]!.note).toBe('3 of 10 right · 900 points · fastest 2.1s');
    expect(rows[1]!.note).toBe('3 of 10 right · 900 points');
  });

  it('is worth showing after two games, or in the lobby of the second', () => {
    const room = { games: 1, players: [] };
    expect(hasRoom({ status: 'completed', room })).toBe(false);
    expect(hasRoom({ status: 'lobby', room })).toBe(true);
    expect(hasRoom({ status: 'completed', room: { ...room, games: 2 } })).toBe(true);
    expect(hasRoom({ status: 'lobby' })).toBe(false);
    expect(roomTitle(room)).toBe('This room after 1 game');
  });
});

describe('advanceDue', () => {
  it('waits for the deadline plus the delay', () => {
    expect(advanceDue(makeGame(), 19_999)).toBe(false);
    expect(advanceDue(makeGame(), 20_000)).toBe(true);
    expect(advanceDue(makeGame(), 20_000, 1500)).toBe(false);
  });

  it('ends a question early once everyone answered', () => {
    expect(advanceDue(makeGame({ answeredUserIds: ['a', 'b'] }), 0)).toBe(true);
    expect(advanceDue(makeGame({ status: 'reveal', answeredUserIds: ['a', 'b'] }), 0)).toBe(false);
  });

  it('never advances while paused, in the lobby or after the end', () => {
    expect(advanceDue(makeGame({ paused: true }), 99_999)).toBe(false);
    expect(advanceDue(makeGame({ status: 'lobby' }), 99_999)).toBe(false);
    expect(advanceDue(makeGame({ status: 'completed', current: null }), 99_999)).toBe(false);
  });
});

describe('remainingMs', () => {
  it('counts down to the deadline and freezes while paused', () => {
    expect(remainingMs(makeGame(), 5_000)).toBe(15_000);
    expect(remainingMs(makeGame(), 25_000)).toBe(0);
    expect(remainingMs(makeGame({ paused: true, pausedRemainingMs: 7_000 }), 99_999)).toBe(7_000);
  });

  it('stays full until a question opens', () => {
    const game = makeGame({ current: { round: 0, index: 0, phaseStartedAt: 2_000, phaseEndsAt: 22_000 } });
    expect(remainingMs(game, 800)).toBe(20_000);
    expect(remainingMs(game, 7_000)).toBe(15_000);
  });
});

describe('standings', () => {
  it('ranks by score, shares ranks on ties and breaks display order by join time', () => {
    const rows = standings({ players: [player('c', 3), player('a', 1), player('b', 2)], scores: { a: 10, b: 30, c: 10 } });
    expect(rows.map(r => [r.player.userId, r.rank])).toEqual([
      ['b', 1],
      ['a', 2],
      ['c', 2]
    ]);
  });
});

describe('hostPose', () => {
  const right = { choice: 0, ms: 100, correct: true };
  const wrong = { choice: 1, ms: 100, correct: false };
  it('cheers when everyone is right and winces when nobody is', () => {
    expect(hostPose(makeGame({ status: 'reveal', answers: { a: right, b: right } }))).toBe('cheer');
    expect(hostPose(makeGame({ status: 'reveal', answers: { a: wrong } }))).toBe('wince');
    expect(hostPose(makeGame({ status: 'reveal', answers: { a: right, b: wrong } }))).toBe('idle');
  });
  it('stays idle outside the reveal and cheers at the end', () => {
    expect(hostPose(makeGame({ status: 'question', answers: { a: right, b: right } }))).toBe('idle');
    expect(hostPose(makeGame({ status: 'completed' }))).toBe('cheer');
  });
});

describe('brainTrustCues', () => {
  const at = (index: number) => ({ round: 0, index, phaseStartedAt: 0, phaseEndsAt: 1 });
  const right = { choice: 0, ms: 100, correct: true };
  const wrong = { choice: 1, ms: 100, correct: false };
  const sfx = (prev: Partial<BrainTrustGame> | undefined, next: Partial<BrainTrustGame>) =>
    brainTrustCues(prev && makeGame(prev), makeGame(next));

  it('stays quiet on a first view or a different game', () => {
    expect(sfx(undefined, { status: 'completed' })).toEqual([]);
    expect(brainTrustCues(makeGame({ status: 'scoreboard' }), makeGame({ id: 'g2', status: 'completed' }))).toEqual([]);
  });

  it('chimes when a player joins and clicks when an answer locks in', () => {
    expect(sfx({ status: 'lobby', players: [player('a')] }, { status: 'lobby' })).toEqual([{ sfx: 'join', delayMs: 0 }]);
    expect(sfx({ answeredUserIds: [] }, { answeredUserIds: ['a'] })).toEqual([{ sfx: 'lock', delayMs: 0 }]);
    expect(sfx({ answeredUserIds: ['a'], current: at(1) }, { answeredUserIds: ['a', 'b'], current: at(2) })).toEqual([]);
  });

  it('stings each new round and marks the question appearing', () => {
    expect(sfx({ status: 'reveal', current: at(2) }, { status: 'intro', current: at(0) })).toEqual([
      { sfx: 'round', delayMs: 0 }
    ]);
    expect(sfx({ status: 'reveal' }, { status: 'intro', current: at(1) })).toEqual([]);
    expect(sfx({ status: 'intro' }, { status: 'reading' })).toEqual([{ sfx: 'question', delayMs: 0 }]);
    expect(sfx({ status: 'intro' }, { status: 'question' })).toEqual([{ sfx: 'question', delayMs: 0 }]);
    expect(sfx({ status: 'reading' }, { status: 'question' })).toEqual([]);
  });

  it("plays time's up as the answer beat starts when someone didn't answer", () => {
    expect(sfx({ status: 'question' }, { status: 'answer', answeredUserIds: ['a'] })).toEqual([{ sfx: 'timesup', delayMs: 0 }]);
    expect(sfx({ status: 'question' }, { status: 'answer', answeredUserIds: ['a', 'b'] })).toEqual([]);
  });

  it('plays the result at the reveal, after the answer beat', () => {
    expect(sfx({ status: 'answer' }, { status: 'reveal', answeredUserIds: ['a'], answers: { a: right } })).toEqual([
      { sfx: 'correct', delayMs: 0 }
    ]);
    expect(sfx({ status: 'answer' }, { status: 'reveal', answeredUserIds: ['a', 'b'], answers: { a: wrong, b: wrong } })).toEqual([]);
  });

  it('shows results from the reveal on, not during the answer beat', () => {
    expect(resultsShown({ status: 'answer' })).toBe(false);
    expect(resultsShown({ status: 'question' })).toBe(false);
    expect(resultsShown({ status: 'reveal' })).toBe(true);
    expect(resultsShown({ status: 'completed' })).toBe(true);
  });

  it('rolls the drums for the scoreboard and plays the fanfare at the end', () => {
    expect(sfx({ status: 'reveal' }, { status: 'scoreboard' })).toEqual([{ sfx: 'drumroll', delayMs: 0 }]);
    expect(sfx({ status: 'reveal' }, { status: 'completed' })).toEqual([{ sfx: 'winner', delayMs: 0 }]);
  });
});

describe('brainTrustMusic', () => {
  it('loops in the lobby and during the timer, plays the outro at the end, and stops when paused', () => {
    expect(brainTrustMusic({ status: 'lobby', paused: false })).toBe('lobby');
    expect(brainTrustMusic({ status: 'question', paused: false })).toBe('thinking');
    expect(brainTrustMusic({ status: 'question', paused: true })).toBeNull();
    (['intro', 'reading', 'answer', 'reveal', 'scoreboard'] as const).forEach(status =>
      expect(brainTrustMusic({ status, paused: false })).toBe('thinking')
    );
    expect(brainTrustMusic({ status: 'completed', paused: false })).toBe('outro');
  });
});

describe('pickersByChoice', () => {
  it('groups players under the choice they picked', () => {
    const game = makeGame({ answers: { a: { choice: 1, ms: 100 }, b: { choice: 1, ms: 200 } } });
    expect(pickersByChoice(game, 4).map(list => list.map(p => p.userId))).toEqual([[], ['a', 'b'], [], []]);
  });
});

describe('text helpers', () => {
  it('normalizes join codes', () => {
    expect(normalizeJoinCode(' ab-c d3 ')).toBe('ABCD3');
  });

  it('parses topics from commas and lines, deduped and capped', () => {
    expect(parseTopics('90s anime, Science\nscience,  , Bread   baking', 3)).toEqual([
      '90s anime',
      'Science',
      'Bread baking'
    ]);
    expect(parseTopics('a,b,c,d', 2)).toEqual(['a', 'b']);
  });

  it('names a themed round, and opens it with a title card on its first question only', () => {
    const question = { key: 'r1q2', round: 1, index: 2, topic: 'T', theme: { id: 'all_in', name: 'All In', rule: '' } } as BrainTrustGame['question'];
    const game = makeGame({ status: 'intro', question });
    expect(phaseLabel(game)).toBe('Round 2: All In · Question 3 of 5');
    expect(shortPhaseLabel(game)).toBe('All In · 3/5');
    expect(opensTheme(game)).toBe(false);
    expect(opensTheme({ ...game, current: { ...game.current!, index: 0 } })).toBe(true);
    expect(opensTheme(makeGame({ status: 'intro' }))).toBe(false);
  });

  it('ends betting once everyone has bet, and offers bets up to the most allowed', () => {
    expect(advanceDue(makeGame({ status: 'wager', answeredUserIds: ['a'] }), 0)).toBe(false);
    expect(advanceDue(makeGame({ status: 'wager', answeredUserIds: ['a', 'b'] }), 0)).toBe(true);
    expect(betSteps(1000)).toEqual([0, 250, 500, 1000]);
  });

  it('labels the phase and the overall question number', () => {
    expect(phaseLabel(makeGame())).toBe('Round 2 of 3 · Question 3 of 5');
    expect(questionNumber(makeGame())).toBe(8);
  });

  it('describes question prep', () => {
    expect(prepLabel(makeGame())).toBeUndefined();
    expect(prepLabel(makeGame({ prep: { running: true, needed: 15, ready: 4, updatedAt: 0 } }))).toBe(
      'Writing your questions… 4 of 15 ready'
    );
    expect(prepLabel(makeGame({ prep: { running: false, needed: 15, ready: 15, updatedAt: 0 } }))).toBe(
      'Your questions are ready'
    );
    expect(prepLabel(makeGame({ prep: { running: false, needed: 15, ready: 2, updatedAt: 0, failed: true } }))).toBe(
      "Couldn't write new questions: 2 of 15 ready"
    );
  });

  it('says how each topic is coming along', () => {
    const topics = ['Naruto', 'Bleach', 'Bread', 'Tudors', 'Tea'].map((topic, i) => ({ topic, needed: 2, ready: i ? 0 : 2 }));
    const running = makeGame({ prep: { running: true, needed: 10, ready: 2, updatedAt: 0, topics } });
    expect(topicStatus(running, 'naruto')).toBe('ready');
    expect(topicStatus(running, 'Bleach')).toBe('writing…');
    expect(topicStatus(running, 'Space')).toBeUndefined();
    expect(writingLine(running)).toBe('Writing about Bleach, Bread, Tudors and 1 more…');
    const stopped = makeGame({ prep: { ...running.prep!, running: false } });
    expect(topicStatus(stopped, 'Bleach')).toBe('none yet');
    expect(writingLine(stopped)).toBeUndefined();
    expect(writingLine(makeGame())).toBeUndefined();
  });
});

describe('brainTrustTrackIndex', () => {
  it('keeps one take per game and spreads games across the takes', () => {
    expect(brainTrustTrackIndex('game-1', 2)).toBe(brainTrustTrackIndex('game-1', 2));
    expect(brainTrustTrackIndex('anything', 1)).toBe(0);
    const picks = new Set(['6752a1f0c3e4b2a19d8e7f01', '6752a1f0c3e4b2a19d8e7f02', '6752a1f0c3e4b2a19d8e7f03', '6752a1f0c3e4b2a19d8e7f04'].map(id => brainTrustTrackIndex(id, 2)));
    expect(picks).toEqual(new Set([0, 1]));
  });
});

describe('tie-breakers', () => {
  const tiebreak = (userIds: string[]) =>
    makeGame({
      players: [player('a', 1), player('b', 2), player('c', 3)],
      question: { tiebreakUserIds: userIds } as BrainTrustGame['question']
    });

  it('ranks a winner settled on right answers above the player they tied with', () => {
    const rows = standings({ players: [player('a', 1), player('b', 2)], scores: { a: 10, b: 10 }, winnerUserId: 'b' });
    expect(rows.map(r => [r.player.userId, r.rank])).toEqual([
      ['b', 1],
      ['a', 2]
    ]);
  });

  it('lets only the tied players answer a tie-breaker', () => {
    const game = tiebreak(['a', 'b']);
    expect(canAnswer(game, 'a')).toBe(true);
    expect(canAnswer(game, 'c')).toBe(false);
    expect(canAnswer(game, 'stranger')).toBe(false);
    expect(canAnswer(makeGame(), 'b')).toBe(true);
  });

  it('labels the tie-breaker instead of a round and question number', () => {
    const game = tiebreak(['a', 'b']);
    const bestOf = { ...game, current: { ...game.current!, index: 1 }, question: { ...game.question!, tiebreak: 'best_of' as const } };
    expect(phaseLabel(bestOf)).toBe('Tie-breaker · Question 2 of 3');
    expect(phaseLabel({ ...game, question: { ...game.question!, tiebreak: 'elimination' } })).toBe('Tie-breaker · Sudden death');
  });
});

describe('debateSplit', () => {
  it('splits evenly before anyone picks', () => {
    expect(debateSplit([0, 0])).toEqual([50, 50]);
  });

  it('gives whole percents that always add up to 100', () => {
    expect(debateSplit([1, 2])).toEqual([33, 67]);
    expect(debateSplit([3, 0])).toEqual([100, 0]);
  });
});

describe('isFinalRound', () => {
  it('is the last regular round of a game with more than one, never a tie-breaker', () => {
    const settings = { ...DEFAULT_BRAIN_TRUST_SETTINGS, rounds: 3 };
    const at = (round: number) => ({ round, index: 0, phaseStartedAt: 0, phaseEndsAt: 1 });
    expect(isFinalRound(makeGame({ settings, current: at(2) }))).toBe(true);
    expect(isFinalRound(makeGame({ settings, current: at(1) }))).toBe(false);
    expect(isFinalRound(makeGame({ settings: { ...settings, rounds: 1 }, current: at(0) }))).toBe(false);
    const tiebreak = { ...makeGame().question!, tiebreakUserIds: ['a', 'b'] };
    expect(isFinalRound(makeGame({ settings, current: at(2), question: tiebreak }))).toBe(false);
  });
});

describe('showDelay', () => {
  const game = (status: string, showAt?: number, extra = {}) =>
    ({ status, showAt, question: { key: 'r0q0' }, paused: false, ...extra }) as unknown as BrainTrustGame;

  it('holds a new phase until its moment, phones a little less', () => {
    expect(showDelay(game('answer'), game('reveal', 1400), 1150)).toBe(250);
    expect(showDelay(game('answer'), game('reveal', 1400), 1150, 100)).toBe(150);
  });

  it('shows late news, the first load, questions and news within a phase at once', () => {
    expect(showDelay(game('answer'), game('reveal', 1400), 1500)).toBe(0);
    expect(showDelay(undefined, game('reveal', 1400), 1000)).toBe(0);
    expect(showDelay(game('reading'), game('question'), 1000)).toBe(0);
    expect(showDelay(game('reveal', 1400), game('reveal', 1400), 1000)).toBe(0);
    expect(showDelay(game('answer'), game('reveal', 1400, { paused: true }), 1000)).toBe(0);
  });

  it('never holds longer than a second, whatever the clocks say', () => {
    expect(showDelay(game('answer'), game('reveal', 90_000), 1000)).toBe(1000);
  });
});

describe('waiting on people', () => {
  const names = (...ids: string[]) => ids.map(id => player(id));

  it('names everyone still picking topics', () => {
    expect(editorsLine({ players: names('Ana', 'Bo') })).toBeUndefined();
    expect(editorsLine({ players: names('Ana', 'Bo', 'Cy').map(p => ({ ...p, editing: p.userId !== 'Bo' })) })).toBe(
      'Waiting for Ana and Cy to finish picking topics…'
    );
  });

  it('names everyone who has not locked in', () => {
    expect(pickingLine({ players: names('Ana') })).toBeUndefined();
    expect(pickingLine({ players: names('Ana', 'Bo').map(p => ({ ...p, picking: true })) })).toBe('Waiting for Ana and Bo to lock in…');
  });

  it('says how many more votes would discard the game', () => {
    const players = names('Ana', 'Bo', 'Cy', 'Di');
    expect(discardLine({ players, discard: { userIds: [], needed: 3 } })).toBeUndefined();
    expect(discardLine({ players, discard: { userIds: ['Ana'], needed: 3 } })).toBe('Ana voted to discard this game. 2 more votes needed.');
    expect(discardLine({ players, discard: { userIds: ['Ana', 'Bo'], needed: 3 } })).toBe('Ana and Bo voted to discard this game. 1 more vote needed.');
  });
});

describe('placeTopic', () => {
  it('adds, changes, clears and splits topics', () => {
    expect(placeTopic(['Tea'], 1, ' 90s  anime ', 3)).toEqual(['Tea', '90s anime']);
    expect(placeTopic(['Tee', 'Space'], 0, 'Tea', 3)).toEqual(['Tea', 'Space']);
    expect(placeTopic(['Tea', 'Space'], 0, '', 3)).toEqual(['Space']);
    expect(placeTopic([], 0, 'Tea, Space', 3)).toEqual(['Tea', 'Space']);
  });

  it('drops repeats, stops at the limit and leaves commas in saved topics alone', () => {
    expect(placeTopic(['Tea'], 1, 'tea', 3)).toEqual(['Tea']);
    expect(placeTopic(['A', 'B', 'C'], 3, 'D', 3)).toEqual(['A', 'B', 'C']);
    expect(placeTopic(['Earth, Wind & Fire'], 1, '', 3)).toEqual(['Earth, Wind & Fire']);
  });
});
