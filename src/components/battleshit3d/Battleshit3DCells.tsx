'use client';

import { useRef, useState } from 'react';

import type { BattleshitGame } from '@/types/battleshit';
import { canFire, cellName, moveFocus } from '@/utils/battleshit';

interface Battleshit3DCellsProps {
  game: BattleshitGame;
  onFire: (cell: number) => void;
  onFocusCell: (cell: number | null) => void;
}

// The canvas is decoration; these hidden buttons are the board for keyboards and screen readers (spec R-4).
export const Battleshit3DCells = ({ game, onFire, onFocusCell }: Battleshit3DCellsProps) => {
  const [focused, setFocused] = useState(0);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: React.KeyboardEvent, cell: number) => {
    const next = moveFocus(cell, event.key);
    if (next === null) return;
    event.preventDefault();
    setFocused(next);
    cellRefs.current[next]?.focus();
  };

  return (
    <div role="group" aria-label="The bowl" inert={game.phase === 'title'} className="sr-only">
      {game.shots.map((shot, cell) => (
        <button
          key={cell}
          ref={element => {
            cellRefs.current[cell] = element;
          }}
          type="button"
          tabIndex={cell === focused ? 0 : -1}
          aria-disabled={!canFire(game, cell)}
          aria-label={shot ? `${cellName(cell)}, ${shot}` : cellName(cell)}
          onClick={() => onFire(cell)}
          onFocus={() => {
            setFocused(cell);
            onFocusCell(cell);
          }}
          onBlur={() => onFocusCell(null)}
          onKeyDown={event => handleKeyDown(event, cell)}
        />
      ))}
    </div>
  );
};
