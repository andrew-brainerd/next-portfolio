import { describe, expect, it } from 'vitest';

import { DEFAULT_BRAIN_TRUST_SETTINGS } from '@/constants/brainTrust';
import type { BrainTrustGame, BrainTrustPlayer } from '@/types/brainTrust';
import {
  advanceDue,
  hostPose,
  normalizeJoinCode,
  parseTopics,
  phaseLabel,
  pickersByChoice,
  prepLabel,
  questionNumber,
  remainingMs,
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
  });
});
