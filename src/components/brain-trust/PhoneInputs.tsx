'use client';

import { useState } from 'react';

import { CHOICE_BG, CHOICE_TEXT } from '@/components/brain-trust/choiceStyles';
import { GOLD_BUTTON } from '@/components/brain-trust/phoneStyles';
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

const LOCK_BUTTON = `${GOLD_BUTTON} mt-auto`;
const CHOICE_TEXT_SIZE = 'text-[clamp(1rem,4.6vw,1.3rem)] leading-tight';
const PICKED = 'border-bt-cream bg-bt-teal text-bt-cream';
const UNPICKED = 'border-bt-line/30 bg-bt-night/70 text-bt-cream';

const ChoiceButtons = ({ q, given, locked, dim, onSubmit }: PhoneInputProps) => {
  const picked = given?.choice;
  const trueFalse = q.format === 'true_false';
  return (
    // Rows share the free height, so the buttons grow on tall phones and shrink on short ones.
    <div className={`grid flex-1 auto-rows-fr gap-3 short:gap-2 ${trueFalse ? 'grid-cols-2' : 'grid-cols-1'}`}>
      {q.choices.map((choice, i) => {
        const chosen = picked === i;
        const faded = picked !== undefined && !chosen;
        return (
          <button
            key={choice}
            type="button"
            disabled={locked}
            onClick={() => onSubmit({ choice: i })}
            className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-3xl px-4 py-2 font-semibold shadow-[0_6px_0_rgb(0_0_0/0.25)] transition active:translate-y-1 active:shadow-none short:min-h-12 short:rounded-2xl ${CHOICE_BG[i]} ${CHOICE_TEXT[i]} ${
              trueFalse ? 'flex-col justify-center text-center font-oswald text-[clamp(1.6rem,8vw,2.5rem)] font-bold' : `text-left ${CHOICE_TEXT_SIZE}`
            } ${chosen ? 'ring-4 ring-bt-cream' : ''} ${faded ? 'opacity-30' : ''} ${dim ? 'opacity-60' : ''}`}
          >
            {!trueFalse && (
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-bt-night/20 font-oswald text-2xl font-bold short:size-8 short:text-xl">
                {BRAIN_TRUST_CHOICE_LABELS[i]}
              </span>
            )}
            <span className="min-w-0 break-words">{choice}</span>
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
    <div className="flex flex-1 flex-col gap-3 short:gap-2">
      <p className="text-center text-sm text-bt-mist short:text-xs">Tick every one that fits. Wrong ticks cost points.</p>
      <div className={`grid flex-1 auto-rows-fr grid-cols-2 gap-2 ${dim ? 'opacity-60' : ''}`}>
        {q.choices.map((choice, i) => {
          const on = shown.includes(i);
          return (
            <button
              key={choice}
              type="button"
              disabled={locked}
              aria-pressed={on}
              onClick={() => toggle(i)}
              className={`relative min-h-12 cursor-pointer rounded-2xl border-2 px-2 py-1 font-semibold break-words transition active:scale-95 short:min-h-10 ${CHOICE_TEXT_SIZE} ${on ? PICKED : UNPICKED}`}
            >
              {on && (
                <span aria-hidden className="absolute top-1 right-2 font-oswald text-sm text-bt-gold">
                  ✓
                </span>
              )}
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
    <div className="flex flex-1 flex-col gap-3 short:gap-2">
      <p className="text-center text-sm text-bt-mist short:text-xs">Tap them in order, first to last. Tap again to undo.</p>
      <div className={`grid flex-1 auto-rows-fr grid-cols-1 gap-2 ${dim ? 'opacity-60' : ''}`}>
        {q.choices.map((choice, i) => {
          const position = shown.indexOf(i);
          return (
            <button
              key={choice}
              type="button"
              disabled={locked}
              onClick={() => tap(i)}
              className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border-2 px-3 py-1 text-left font-semibold transition active:scale-95 short:min-h-10 ${CHOICE_TEXT_SIZE} ${
                position >= 0 ? PICKED : UNPICKED
              }`}
            >
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-full font-oswald text-xl short:size-7 short:text-lg ${
                  position >= 0 ? 'bg-bt-gold text-bt-night' : 'border-2 border-dashed border-bt-line/40'
                }`}
              >
                {position >= 0 ? position + 1 : ''}
              </span>
              <span className="min-w-0 break-words">{choice}</span>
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
  'min-h-16 w-full min-w-0 rounded-3xl border-2 border-bt-line/40 bg-bt-night/70 px-4 text-[clamp(1.25rem,6vw,1.75rem)] font-semibold text-bt-cream placeholder:text-bt-mist/60 focus:border-bt-gold focus:outline-none disabled:opacity-60';

const TypeIn = ({ given, locked, onSubmit }: PhoneInputProps) => {
  const [text, setText] = useState('');
  const value = given?.text ?? text;
  return (
    <form
      className="flex flex-1 flex-col justify-center gap-3 short:justify-start"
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
      className="flex flex-1 flex-col justify-center gap-3 short:justify-start"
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
