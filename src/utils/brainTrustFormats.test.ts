import { describe, expect, it } from 'vitest';

import { answerLabel, givenLabel, gridPickers, isChoiceFormat, parseGuess, stageLayout } from '@/utils/brainTrustFormats';
import type { BrainTrustGame, BrainTrustQuestion } from '@/types/brainTrust';

const question = (overrides: Partial<BrainTrustQuestion>): BrainTrustQuestion => ({
  key: 'r0q0',
  round: 0,
  index: 0,
  topic: 'T',
  difficulty: 'medium',
  format: 'multiple_choice',
  prompt: 'P',
  choices: ['a', 'b', 'c', 'd'],
  ...overrides
});

describe('stageLayout', () => {
  it('picks the grid, an open panel or choice slots by format while a question is live', () => {
    const game = (format: BrainTrustQuestion['format'], status = 'question') =>
      ({ status, question: question({ format }) }) as Pick<BrainTrustGame, 'status' | 'question'>;
    expect(stageLayout(game('select_all'))).toBe('grid');
    expect(stageLayout(game('type_in', 'intro'))).toBe('open');
    expect(stageLayout(game('closest_number', 'reveal'))).toBe('open');
    expect(stageLayout(game('ordering'))).toBe('choices');
    expect(stageLayout(game('odd_one_out'))).toBe('choices');
    expect(stageLayout(game('select_all', 'scoreboard'))).toBe('choices');
    expect(stageLayout(undefined)).toBe('choices');
  });
});

describe('isChoiceFormat', () => {
  it('counts odd one out as a tap-one-answer format', () => {
    expect(isChoiceFormat('odd_one_out')).toBe(true);
    expect(isChoiceFormat('multiple_choice')).toBe(true);
    expect(isChoiceFormat('select_all')).toBe(false);
  });
});

describe('parseGuess', () => {
  it('reads numbers with commas and rejects anything else', () => {
    expect(parseGuess('1,234')).toBe(1234);
    expect(parseGuess(' 2.5 ')).toBe(2.5);
    expect(parseGuess('-40')).toBe(-40);
    expect(parseGuess('12km')).toBeUndefined();
    expect(parseGuess('')).toBeUndefined();
  });
});

describe('labels', () => {
  it('describes the right answer and a player answer per format', () => {
    const grid = question({ format: 'select_all', answerIndices: [0, 2] });
    expect(answerLabel(grid)).toBe('a, c');
    expect(givenLabel(grid, { choice: -1, ms: 0, picks: [1] })).toBe('b');
    const order = question({ format: 'ordering', answerOrder: [2, 0, 1, 3] });
    expect(answerLabel(order)).toBe('1. c  2. a  3. b  4. d');
    const number = question({ format: 'closest_number', choices: [], answerNumber: 8849, unit: 'm' });
    expect(answerLabel(number)).toBe('8,849 m');
    expect(givenLabel(number, { choice: -1, ms: 0, guess: 9000 })).toBe('9,000 m');
    expect(answerLabel(question({ answerIndex: 1 }))).toBe('b');
    expect(givenLabel(question({}), { choice: 1, ms: 0 })).toBeUndefined();
  });

  it('lists who ticked a grid tile', () => {
    const game = {
      players: [{ userId: 'a' }, { userId: 'b' }],
      answers: { a: { choice: -1, ms: 0, picks: [0, 3] }, b: { choice: -1, ms: 0, picks: [3] } }
    } as unknown as Pick<BrainTrustGame, 'players' | 'answers'>;
    expect(gridPickers(game, 3).map(p => p.userId)).toEqual(['a', 'b']);
    expect(gridPickers(game, 0).map(p => p.userId)).toEqual(['a']);
  });
});
