import { FitText } from '@/components/brain-trust/FitText';
import { CHOICE_BG, CHOICE_TEXT } from '@/components/brain-trust/choiceStyles';
import { rectStyle, STAGE } from '@/components/brain-trust/TvStage';
import { BRAIN_TRUST_CHOICE_LABELS } from '@/constants/brainTrust';
import { pickersByChoice, resultsShown } from '@/utils/brainTrust';
import { answerLabel, gridPickers } from '@/utils/brainTrustFormats';
import type { BrainTrustGame, BrainTrustQuestion } from '@/types/brainTrust';

interface TvAnswersProps {
  game: BrainTrustGame;
  q: BrainTrustQuestion;
  revealed: boolean;
}

const Count = ({ n }: { n: number }) =>
  n > 0 ? <span className="shrink-0 rounded-full bg-bt-night/70 px-[0.7cqw] text-[1.2cqw]">{n}</span> : null;

const ChoiceSlots = ({ game, q, revealed }: TvAnswersProps) => {
  const pickers = resultsShown(game) ? pickersByChoice(game, q.choices.length) : [];
  const trueFalse = q.format === 'true_false';
  return q.choices.map((choice, i) => {
    const slot = STAGE.slots[i];
    if (!slot) return null;
    const correct = revealed && i === q.answerIndex;
    const dim = revealed && !correct;
    const label = trueFalse ? undefined : BRAIN_TRUST_CHOICE_LABELS[i];
    return (
      <div
        key={choice}
        style={rectStyle(slot)}
        className={`flex items-center gap-[0.8cqw] rounded-full px-[1.4cqw] transition-all duration-500 ${
          correct ? 'bg-bt-right/40' : dim ? 'bg-bt-night/70 opacity-60' : ''
        }`}
      >
        <span
          className={`flex aspect-square h-[62%] shrink-0 items-center justify-center rounded-full text-[1.3cqw] font-bold ${CHOICE_BG[i]} ${CHOICE_TEXT[i]}`}
        >
          {label ?? (i === 0 ? '✓' : '✗')}
        </span>
        <FitText fitKey={choice} minScale={0.55} className="flex h-full min-w-0 flex-1 items-center">
          <span className="text-[1.6cqw] leading-tight font-semibold">{choice}</span>
        </FitText>
        {pickers[i] && <Count n={pickers[i].length} />}
      </div>
    );
  });
};

// Pick all: every tile shows; the reveal lights the right ones and counts who ticked each.
const GridTiles = ({ game, q, revealed }: TvAnswersProps) => {
  const right = new Set(q.answerIndices ?? []);
  return q.choices.map((choice, i) => {
    const slot = STAGE.grid[i];
    if (!slot) return null;
    const correct = revealed && right.has(i);
    return (
      <div
        key={choice}
        style={rectStyle(slot)}
        className={`flex items-center gap-[0.4cqw] rounded-full px-[0.9cqw] transition-all duration-500 ${
          correct ? 'bg-bt-right/40' : revealed ? 'bg-bt-night/70 opacity-55' : ''
        }`}
      >
        <FitText fitKey={choice} minScale={0.5} className="flex h-full min-w-0 flex-1 items-center justify-center">
          <span className="text-center text-[1.3cqw] leading-tight font-semibold">{choice}</span>
        </FitText>
        {revealed && resultsShown(game) && <Count n={gridPickers(game, i).length} />}
      </div>
    );
  });
};

// Put in order: lettered while open; the reveal lays the items out in order with their values.
const OrderSlots = ({ q, revealed }: TvAnswersProps) => {
  const shown = revealed && q.answerOrder ? q.answerOrder : q.choices.map((_, i) => i);
  return shown.map((item, position) => {
    const slot = STAGE.slots[position];
    const choice = q.choices[item];
    if (!slot || choice === undefined) return null;
    return (
      <div
        key={choice}
        style={rectStyle(slot)}
        className={`flex items-center gap-[0.8cqw] rounded-full px-[1.4cqw] transition-all duration-500 ${revealed ? 'bg-bt-right/30' : ''}`}
      >
        <span
          className={`flex aspect-square h-[62%] shrink-0 items-center justify-center rounded-full text-[1.3cqw] font-bold ${
            revealed ? 'bg-bt-gold text-bt-night' : `${CHOICE_BG[item]} ${CHOICE_TEXT[item]}`
          }`}
        >
          {revealed ? position + 1 : BRAIN_TRUST_CHOICE_LABELS[item]}
        </span>
        <FitText fitKey={`${choice}:${revealed}`} minScale={0.55} className="flex h-full min-w-0 flex-1 items-center">
          <span className="text-[1.5cqw] leading-tight font-semibold">{choice}</span>
        </FitText>
        {revealed && q.orderValues?.[item] && (
          <span className="shrink-0 text-[1.2cqw] text-bt-gold">{q.orderValues[item]}</span>
        )}
      </div>
    );
  });
};

// Type-in and closest number: a prompt to answer on the phone, then the answer.
const OpenAnswer = ({ game, q, revealed }: TvAnswersProps) => {
  const number = q.format === 'closest_number';
  const right = Object.values(game.answers).filter(a => a.correct).length;
  let note = '';
  if (!resultsShown(game)) note = '';
  else if (revealed && number) note = right ? 'Closest guess wins' : 'Nobody got close enough';
  else if (revealed) note = `${right} of ${game.players.length} got it`;
  return (
    <div style={rectStyle(STAGE.open)} className="flex flex-col items-center justify-center gap-[0.4cqw] px-[2cqw] text-center">
      {revealed ? (
        <>
          <FitText fitKey={answerLabel(q)} minScale={0.5} className="flex w-full items-center justify-center">
            <span className="text-[3cqw] leading-tight font-bold text-bt-gold">{answerLabel(q)}</span>
          </FitText>
          <p className="text-[1.3cqw] text-bt-mist">{note}</p>
        </>
      ) : (
        <>
          <p className="text-[2cqw] font-semibold">{number ? 'Guess the number on your phone' : 'Type your answer on your phone'}</p>
          <p className="text-[1.3cqw] text-bt-mist">
            {number ? `Closest guess wins${q.unit ? ` · in ${q.unit}` : ''}` : 'Spelling doesn’t need to be perfect'}
          </p>
        </>
      )}
    </div>
  );
};

export const TvAnswers = (props: TvAnswersProps) => {
  switch (props.q.format) {
    case 'select_all':
      return <GridTiles {...props} />;
    case 'ordering':
      return <OrderSlots {...props} />;
    case 'type_in':
    case 'closest_number':
      return <OpenAnswer {...props} />;
    default:
      return <ChoiceSlots {...props} />;
  }
};
