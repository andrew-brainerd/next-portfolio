'use client';

import { useState } from 'react';

import { CHOICE_BG, CHOICE_TEXT } from '@/components/brain-trust/choiceStyles';
import { BRAIN_TRUST_CHOICE_LABELS, BRAIN_TRUST_LIMITS } from '@/constants/brainTrust';
import { parseGuess } from '@/utils/brainTrustFormats';
import type { BrainTrustQuestion, BrainTrustResponse } from '@/types/brainTrust';

export interface PhoneInputProps {
  q: BrainTrustQuestion;
  // What this player already sent, once they have.
  given?: BrainTrustResponse;
  // Answers are locked (the reading, a pause, or already answered).
  locked: boolean;
  dim: boolean;
  onSubmit: (response: BrainTrustResponse) => void;
}

const LOCK_BUTTON =
  'min-h-14 cursor-pointer rounded-2xl bg-bt-gold px-4 text-xl font-bold text-bt-night transition active:scale-95 disabled:cursor-default disabled:opacity-40';

const ChoiceButtons = ({ q, given, locked, dim, onSubmit }: PhoneInputProps) => {
  const picked = given?.choice;
  const trueFalse = q.format === 'true_false';
  return (
    <div className="grid flex-1 grid-cols-1 gap-3">
      {q.choices.map((choice, i) => {
        const chosen = picked === i;
        const faded = picked !== undefined && !chosen;
        return (
          <button
            key={choice}
            type="button"
            disabled={locked}
            onClick={() => onSubmit({ choice: i })}
            className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl px-4 text-left text-xl font-semibold transition active:scale-95 ${CHOICE_BG[i]} ${CHOICE_TEXT[i]} ${
              chosen ? 'ring-4 ring-bt-cream' : ''
            } ${faded ? 'opacity-30' : ''} ${dim ? 'opacity-60' : ''}`}
          >
            {!trueFalse && <span className="font-oswald text-2xl">{BRAIN_TRUST_CHOICE_LABELS[i]}</span>}
            <span>{choice}</span>
          </button>
        );
      })}
    </div>
  );
};

const PickAllGrid = ({ q, given, locked, dim, onSubmit }: PhoneInputProps) => {
  const [ticked, setTicked] = useState<number[]>([]);
  const shown = given?.picks ?? ticked;
  const toggle = (i: number) => setTicked(list => (list.includes(i) ? list.filter(n => n !== i) : [...list, i]));
  return (
    <div className="flex flex-1 flex-col gap-3">
      <p className="text-center text-sm text-bt-mist">Tick every one that fits</p>
      <div className={`grid grid-cols-2 gap-2 ${dim ? 'opacity-60' : ''}`}>
        {q.choices.map((choice, i) => {
          const on = shown.includes(i);
          return (
            <button
              key={choice}
              type="button"
              disabled={locked}
              aria-pressed={on}
              onClick={() => toggle(i)}
              className={`min-h-14 cursor-pointer rounded-2xl border-2 px-2 text-lg leading-tight font-semibold transition active:scale-95 ${
                on ? 'border-bt-cream bg-bt-teal text-bt-cream' : 'border-bt-line/30 bg-bt-night/60'
              }`}
            >
              {choice}
            </button>
          );
        })}
      </div>
      {!given && (
        <button type="button" disabled={locked || !ticked.length} onClick={() => onSubmit({ picks: ticked })} className={LOCK_BUTTON}>
          Lock in{ticked.length ? ` (${ticked.length})` : ''}
        </button>
      )}
    </div>
  );
};

const OrderPicker = ({ q, given, locked, dim, onSubmit }: PhoneInputProps) => {
  const [order, setOrder] = useState<number[]>([]);
  const shown = given?.picks ?? order;
  // Tapping a numbered item takes it, and everything after it, back out.
  const tap = (i: number) =>
    setOrder(list => (list.includes(i) ? list.slice(0, list.indexOf(i)) : [...list, i]));
  return (
    <div className="flex flex-1 flex-col gap-3">
      <p className="text-center text-sm text-bt-mist">Tap them in order, first to last. Tap again to undo.</p>
      <div className={`grid grid-cols-1 gap-2 ${dim ? 'opacity-60' : ''}`}>
        {q.choices.map((choice, i) => {
          const position = shown.indexOf(i);
          return (
            <button
              key={choice}
              type="button"
              disabled={locked}
              onClick={() => tap(i)}
              className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 text-left text-lg font-semibold transition active:scale-95 ${
                position >= 0 ? 'border-bt-cream bg-bt-teal text-bt-cream' : 'border-bt-line/30 bg-bt-night/60'
              }`}
            >
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-full font-oswald text-xl ${
                  position >= 0 ? 'bg-bt-gold text-bt-night' : 'border-2 border-dashed border-bt-line/40'
                }`}
              >
                {position >= 0 ? position + 1 : ''}
              </span>
              <span>{choice}</span>
            </button>
          );
        })}
      </div>
      {!given && (
        <button
          type="button"
          disabled={locked || order.length !== q.choices.length}
          onClick={() => onSubmit({ picks: order })}
          className={LOCK_BUTTON}
        >
          Lock in
        </button>
      )}
    </div>
  );
};

const FIELD =
  'min-h-16 w-full min-w-0 rounded-2xl border-2 border-bt-line/30 bg-bt-night/60 px-4 text-2xl font-semibold text-bt-cream placeholder:text-bt-mist/60 focus:border-bt-gold focus:outline-none disabled:opacity-60';

const TypeIn = ({ given, locked, onSubmit }: PhoneInputProps) => {
  const [text, setText] = useState('');
  const value = given?.text ?? text;
  return (
    <form
      className="flex flex-1 flex-col justify-center gap-3"
      onSubmit={event => {
        event.preventDefault();
        if (text.trim()) onSubmit({ text: text.trim() });
      }}
    >
      <input
        className={FIELD}
        value={value}
        onChange={event => setText(event.target.value)}
        disabled={locked}
        maxLength={BRAIN_TRUST_LIMITS.typedAnswer}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="send"
        placeholder="Your answer"
        aria-label="Your answer"
      />
      <p className="text-center text-sm text-bt-mist">Close spellings count.</p>
      {!given && (
        <button type="submit" disabled={locked || !text.trim()} className={LOCK_BUTTON}>
          Lock in
        </button>
      )}
    </form>
  );
};

const NumberGuess = ({ q, given, locked, onSubmit }: PhoneInputProps) => {
  const [text, setText] = useState('');
  const value = given?.guess !== undefined ? given.guess.toLocaleString('en-US') : text;
  const guess = parseGuess(text);
  return (
    <form
      className="flex flex-1 flex-col justify-center gap-3"
      onSubmit={event => {
        event.preventDefault();
        if (guess !== undefined) onSubmit({ guess });
      }}
    >
      <div className="flex items-center gap-3">
        <input
          className={`${FIELD} text-center tabular-nums`}
          value={value}
          onChange={event => setText(event.target.value)}
          disabled={locked}
          inputMode="decimal"
          autoComplete="off"
          enterKeyHint="send"
          placeholder="Your guess"
          aria-label="Your guess"
        />
        {q.unit && <span className="shrink-0 text-xl text-bt-mist">{q.unit}</span>}
      </div>
      <p className="text-center text-sm text-bt-mist">Closest guess wins.</p>
      {!given && (
        <button type="submit" disabled={locked || guess === undefined} className={LOCK_BUTTON}>
          Lock in
        </button>
      )}
    </form>
  );
};

export const PhoneInput = (props: PhoneInputProps) => {
  switch (props.q.format) {
    case 'select_all':
      return <PickAllGrid {...props} />;
    case 'ordering':
      return <OrderPicker {...props} />;
    case 'type_in':
      return <TypeIn {...props} />;
    case 'closest_number':
      return <NumberGuess {...props} />;
    default:
      return <ChoiceButtons {...props} />;
  }
};
