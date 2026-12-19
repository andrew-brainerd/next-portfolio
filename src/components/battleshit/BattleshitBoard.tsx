'use client';

/* eslint-disable @next/next/no-img-element -- pixel art must not be resampled by the image optimizer */
import { useRef, useState } from 'react';

import { ShipSprite } from '@/components/battleshit/ShipSprite';
import { BATTLESHIT_ART, BOARD_SIZE } from '@/constants/battleshit';
import type { BattleshitGame, BattleshitShip, BattleshitShot } from '@/types/battleshit';
import { canFire, cellName, isSunk, moveFocus } from '@/utils/battleshit';

interface BattleshitBoardProps {
  game: BattleshitGame;
  onFire: (cell: number) => void;
}

interface ShotMarkProps {
  shot: BattleshitShot;
}

const CELL_PERCENT = 100 / BOARD_SIZE;

const ShotMark = ({ shot }: ShotMarkProps) => {
  if (BATTLESHIT_ART) {
    return (
      <img
        src={shot === 'hit' ? BATTLESHIT_ART.plunger : BATTLESHIT_ART.splash}
        alt=""
        draggable={false}
        className={`[image-rendering:pixelated] ${shot === 'hit' ? 'h-full w-full motion-safe:animate-fade' : 'h-3/4 w-3/4 opacity-60'}`}
      />
    );
  }
  return (
    <span
      className={`h-1/2 w-1/2 motion-safe:animate-fade ${shot === 'hit' ? 'bg-red-600' : 'border-2 border-sky-100'}`}
    />
  );
};

// Vertical ships are the same sprite turned a quarter clockwise around their first cell.
const shipStyle = ({ cells, size, vertical }: BattleshitShip): React.CSSProperties => ({
  left: `${(cells[0] % BOARD_SIZE) * CELL_PERCENT}%`,
  top: `${Math.floor(cells[0] / BOARD_SIZE) * CELL_PERCENT}%`,
  width: `${size * CELL_PERCENT}%`,
  height: `${CELL_PERCENT}%`,
  transformOrigin: '0 0',
  transform: vertical ? 'rotate(90deg) translateY(-100%)' : undefined
});

export const BattleshitBoard = ({ game, onFire }: BattleshitBoardProps) => {
  const [focused, setFocused] = useState(0);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isOver = game.phase === 'won' || game.phase === 'lost';
  const visibleShips = game.ships.filter(ship => isOver || isSunk(game, ship));
  // A sunk ship shows whole, so its plungers come off
  const sunkCells = new Set(game.ships.filter(ship => isSunk(game, ship)).flatMap(ship => ship.cells));

  const handleKeyDown = (event: React.KeyboardEvent, cell: number) => {
    const next = moveFocus(cell, event.key);
    if (next === null) return;
    event.preventDefault();
    setFocused(next);
    cellRefs.current[next]?.focus();
  };

  return (
    <div
      role="group"
      aria-label="The bowl"
      inert={game.phase === 'title'}
      className="relative aspect-square w-full touch-manipulation select-none border-4 border-line bg-sky-600"
      style={
        BATTLESHIT_ART
          ? { backgroundImage: `url(${BATTLESHIT_ART.water})`, backgroundSize: '25% 25%', imageRendering: 'pixelated' }
          : undefined
      }
    >
      {visibleShips.map(ship => (
        <div
          key={ship.id}
          className={`pointer-events-none absolute motion-safe:transition-opacity ${isSunk(game, ship) ? '' : 'opacity-60'}`}
          style={shipStyle(ship)}
        >
          <ShipSprite ship={ship} />
        </div>
      ))}
      <div
        className="absolute inset-0 grid"
        style={{ gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)`, gridTemplateRows: `repeat(${BOARD_SIZE}, 1fr)` }}
      >
        {game.shots.map((shot, cell) => {
          const open = canFire(game, cell);
          return (
            <button
              key={cell}
              ref={element => {
                cellRefs.current[cell] = element;
              }}
              type="button"
              tabIndex={cell === focused ? 0 : -1}
              aria-disabled={!open}
              aria-label={shot ? `${cellName(cell)}, ${shot}` : cellName(cell)}
              onClick={() => onFire(cell)}
              onFocus={() => setFocused(cell)}
              onKeyDown={event => handleKeyDown(event, cell)}
              className={`flex items-center justify-center border border-sky-100/25 outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-amber-300 ${
                open ? 'cursor-crosshair hover:bg-sky-100/30' : 'cursor-default'
              }`}
            >
              {shot && !sunkCells.has(cell) && <ShotMark shot={shot} />}
            </button>
          );
        })}
      </div>
    </div>
  );
};
