'use client';

import { useState } from 'react';

import { voteBrainTrustDebate } from '@/api/brainTrust';
import { PHONE_LABEL, PHONE_PANEL } from '@/components/brain-trust/phoneStyles';
import { debateSplit } from '@/utils/brainTrust';
import type { BrainTrustDebate } from '@/types/brainTrust';

interface PhoneDebateProps {
  gameId: string;
  debate: BrainTrustDebate;
  onChange: () => void;
}

const SIDES = ['bg-bt-teal text-bt-cream', 'bg-bt-coral text-bt-night'];

// A lobby either/or card to pass the wait (spec TK-16): tap a side, change it until the card moves on.
export const PhoneDebate = ({ gameId, debate, onChange }: PhoneDebateProps) => {
  const [picked, setPicked] = useState<{ id: string; side: 0 | 1 }>();
  const mine = picked?.id === debate.id ? picked.side : debate.mine;
  const split = debateSplit(debate.counts);

  const pick = async (side: 0 | 1) => {
    setPicked({ id: debate.id, side });
    const result = await voteBrainTrustDebate(gameId, debate.id, side);
    if (!result.ok) setPicked(undefined);
    onChange();
  };

  return (
    <div className={`w-full ${PHONE_PANEL}`}>
      <p className={PHONE_LABEL}>While you wait · pick a side</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {([debate.a, debate.b] as const).map((label, i) => {
          const side = i as 0 | 1;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={mine === side}
              onClick={() => pick(side)}
              className={`min-h-16 min-w-fit flex-[1_1_calc(50%-0.25rem)] cursor-pointer whitespace-nowrap rounded-2xl px-3 py-2 font-oswald text-xl leading-tight font-bold transition active:scale-95 ${SIDES[i]} ${
                mine === undefined || mine === side ? '' : 'opacity-40'
              } ${mine === side ? 'ring-2 ring-bt-cream' : ''}`}
            >
              {label}
            </button>
          );
        })}
      </div>
      {mine !== undefined && (
        <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-bt-night/70" aria-label={`${split[0]}% ${debate.a}, ${split[1]}% ${debate.b}`}>
          <div className="bg-bt-teal transition-[width] duration-500" style={{ width: `${split[0]}%` }} />
          <div className="bg-bt-coral transition-[width] duration-500" style={{ width: `${split[1]}%` }} />
        </div>
      )}
    </div>
  );
};
