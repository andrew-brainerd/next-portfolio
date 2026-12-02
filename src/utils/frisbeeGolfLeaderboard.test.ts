import { describe, expect, it } from 'vitest';

import type { FrisbeeGolfRound } from '@/types/scorebook';
import { computeLeaderboard, formatOverUnder, medalForRank, roundSummary } from '@/utils/frisbeeGolfLeaderboard';

const buildRound = (overrides: Partial<FrisbeeGolfRound> = {}): FrisbeeGolfRound => ({
  id: 'r1',
  ownerUserId: 'owner',
  participantUserIds: ['owner'],
  joinCode: 'ABC12',
  name: 'Test',
  status: 'active',
  holes: [
    { number: 1, par: 3 },
    { number: 2, par: 4 },
    { number: 3, par: 3 }
  ],
  players: [
    { id: 'p1', kind: 'user', userId: 'owner', displayName: 'Alice' },
    { id: 'p2', kind: 'guest', displayName: 'Bob' }
  ],
  scores: {},
  disqualifiedPlayerIds: [],
  createdAt: 0,
  ...overrides
});

describe('medalForRank', () => {
  it('awards medals to the top three only', () => {
    expect(medalForRank(0)).toBe('🥇');
    expect(medalForRank(1)).toBe('🥈');
    expect(medalForRank(2)).toBe('🥉');
    expect(medalForRank(3)).toBeNull();
  });
});

describe('computeLeaderboard', () => {
  it('returns zeroed entries when no scores recorded', () => {
    const board = computeLeaderboard(buildRound());
    expect(board).toHaveLength(2);
    expect(board.every(e => e.total === 0 && e.holesPlayed === 0 && e.overUnder === 0)).toBe(true);
  });

  it('sorts by over/under par ascending, then by total', () => {
    const round = buildRound({
      scores: {
        p1: { 1: 3, 2: 4, 3: 3 },
        p2: { 1: 4, 2: 4, 3: 3 }
      }
    });
    const board = computeLeaderboard(round);
    expect(board[0].displayName).toBe('Alice');
    expect(board[0].overUnder).toBe(0);
    expect(board[0].total).toBe(10);
    expect(board[1].displayName).toBe('Bob');
    expect(board[1].overUnder).toBe(1);
  });

  it('sorts players with zero holes played to the bottom', () => {
    const round = buildRound({
      scores: { p2: { 1: 4, 2: 5, 3: 4 } }
    });
    const board = computeLeaderboard(round);
    expect(board[0].displayName).toBe('Bob');
    expect(board[1].displayName).toBe('Alice');
    expect(board[1].holesPlayed).toBe(0);
  });

  it('carries userId, color, and photoURL through to entries', () => {
    const round = buildRound({
      players: [
        { id: 'p1', kind: 'user', userId: 'u1', displayName: 'Alice', color: '#fff', photoURL: 'http://x/a.jpg' },
        { id: 'p2', kind: 'guest', displayName: 'Bob', color: '#000' }
      ]
    });
    const board = computeLeaderboard(round);
    const alice = board.find(e => e.playerId === 'p1')!;
    expect(alice.userId).toBe('u1');
    expect(alice.color).toBe('#fff');
    expect(alice.photoURL).toBe('http://x/a.jpg');
    const bob = board.find(e => e.playerId === 'p2')!;
    expect(bob.userId).toBeUndefined();
    expect(bob.photoURL).toBeUndefined();
  });

  it('computes parThrough for partial rounds (over/under reflects holes played only)', () => {
    const round = buildRound({
      scores: { p1: { 1: 4 } }
    });
    const board = computeLeaderboard(round);
    const alice = board.find(e => e.displayName === 'Alice')!;
    expect(alice.holesPlayed).toBe(1);
    expect(alice.total).toBe(4);
    expect(alice.parThrough).toBe(3);
    expect(alice.overUnder).toBe(1);
  });

  it('sinks disqualified players to the bottom and marks them, regardless of score', () => {
    const round = buildRound({
      // Bob (p2) has the better score, but is disqualified.
      scores: { p1: { 1: 5, 2: 6, 3: 5 }, p2: { 1: 3, 2: 4, 3: 3 } },
      disqualifiedPlayerIds: ['p2']
    });
    const board = computeLeaderboard(round);
    expect(board[0].playerId).toBe('p1');
    expect(board[0].disqualified).toBe(false);
    expect(board[board.length - 1].playerId).toBe('p2');
    expect(board[board.length - 1].disqualified).toBe(true);
  });
});

describe('formatOverUnder', () => {
  it('returns "E" for even par', () => {
    expect(formatOverUnder(0)).toBe('E');
  });
  it('prefixes positive scores with "+"', () => {
    expect(formatOverUnder(3)).toBe('+3');
  });
  it('keeps negative sign for under par', () => {
    expect(formatOverUnder(-2)).toBe('-2');
  });
});

describe('roundSummary', () => {
  const scores = { p1: { 1: 3, 2: 4, 3: 2 }, p2: { 1: 3, 2: 4, 3: 3 } };

  it('says nothing before the round starts or before any score', () => {
    expect(roundSummary(buildRound({ status: 'setup', scores }))).toBeNull();
    expect(roundSummary(buildRound())).toBeNull();
  });

  it('names the leader of a live round and the winner of a finished one', () => {
    expect(roundSummary(buildRound({ scores }))).toBe('Alice leads (-1)');
    expect(roundSummary(buildRound({ status: 'completed', scores }))).toBe('🏆 Alice (-1)');
  });

  it('reports ties', () => {
    const tied = { p1: { 1: 3 }, p2: { 1: 3 } };
    expect(roundSummary(buildRound({ scores: tied }))).toBe('Tied at E');
    expect(roundSummary(buildRound({ status: 'completed', scores: tied }))).toBe('Tie at E');
  });

  it('skips disqualified players', () => {
    expect(roundSummary(buildRound({ status: 'completed', scores, disqualifiedPlayerIds: ['p1'] }))).toBe(
      '🏆 Bob (E)'
    );
  });
});
