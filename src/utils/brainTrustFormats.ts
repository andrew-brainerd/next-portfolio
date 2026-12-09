import type { BrainTrustFormat, BrainTrustGame, BrainTrustPlayer, BrainTrustQuestion } from '@/types/brainTrust';

// How the TV lays out the answer area: four choice slots, the pick-all grid, or one open panel.
export type BrainTrustStageLayout = 'choices' | 'grid' | 'open';

const LIVE = ['intro', 'reading', 'question', 'answer', 'reveal'];

export const stageLayout = (game: Pick<BrainTrustGame, 'status' | 'question'> | undefined): BrainTrustStageLayout => {
  const format = game?.question && LIVE.includes(game.status) ? game.question.format : undefined;
  if (format === 'select_all') return 'grid';
  if (format === 'type_in' || format === 'closest_number') return 'open';
  return 'choices';
};

export const isChoiceFormat = (format: BrainTrustFormat) =>
  format === 'multiple_choice' || format === 'true_false' || format === 'odd_one_out';

// Players who ticked this tile on a pick-all question.
export const gridPickers = (game: Pick<BrainTrustGame, 'players' | 'answers'>, choice: number): BrainTrustPlayer[] =>
  game.players.filter(p => game.answers[p.userId]?.picks?.includes(choice));

export const formatNumber = (value: number, unit?: string): string =>
  `${value.toLocaleString('en-US', { maximumFractionDigits: 3 })}${unit ? ` ${unit}` : ''}`;

// A typed guess: commas and spaces are ignored; anything else non-numeric makes it invalid.
export const parseGuess = (text: string): number | undefined => {
  const cleaned = text.replace(/[,\s]/g, '');
  if (!/^-?\d*\.?\d+$/.test(cleaned)) return undefined;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : undefined;
};

// The right answer as one line of text, for the phone's reveal.
export const answerLabel = (q: BrainTrustQuestion): string => {
  switch (q.format) {
    case 'select_all':
      return (q.answerIndices ?? []).map(i => q.choices[i]).join(', ');
    case 'ordering':
      return (q.answerOrder ?? []).map((i, rank) => `${rank + 1}. ${q.choices[i]}`).join('  ');
    case 'type_in':
      return q.answerText ?? '';
    case 'closest_number':
      return q.answerNumber === undefined ? '' : formatNumber(q.answerNumber, q.unit);
    default:
      return q.choices[q.answerIndex ?? 0] ?? '';
  }
};

// What a player gave, as text, for formats where that isn't one of the slots.
export const givenLabel = (q: BrainTrustQuestion, answer: BrainTrustGame['answers'][string] | undefined): string | undefined => {
  if (!answer) return undefined;
  if (q.format === 'type_in') return answer.text;
  if (q.format === 'closest_number' && answer.guess !== undefined) return formatNumber(answer.guess, q.unit);
  if (q.format === 'ordering') return answer.picks?.map((i, rank) => `${rank + 1}. ${q.choices[i]}`).join('  ');
  if (q.format === 'select_all') return answer.picks?.map(i => q.choices[i]).join(', ');
  return undefined;
};
