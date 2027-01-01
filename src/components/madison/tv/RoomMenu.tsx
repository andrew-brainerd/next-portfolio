'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { Chip, Slider } from '@/components/madison/tv/TvUI';
import { COUCH_FEET, TV_ON_MOUNT, WALL_CENTER } from '@/constants/madisonTv';
import type { TvPosition, TvShowroomState } from '@/types/madisonTv';

interface MenuGroupProps {
  label: string;
  children: ReactNode;
}

const MenuGroup = ({ label, children }: MenuGroupProps) => {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="mb-2 text-sm text-muted">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
};

interface RoomMenuProps {
  state: TvShowroomState;
  position: TvPosition;
  eyeLevel: TvPosition;
  onChange: (change: Partial<TvShowroomState>) => void;
}

export const RoomMenu = ({ state, position, eyeLevel, onChange }: RoomMenuProps) => {
  const { night, screenOn, person, lowCeiling, fromCouch, oldTv, stand, pc, pcSide, ps5, distance } = state;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      // The room itself counts as inside, so the TV can be dragged with the menu open
      if (!ref.current?.parentElement?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    // Below lg the panel is in the page flow, where closing on an outside tap would move what was tapped
    if (window.matchMedia('(min-width: 64rem)').matches) document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={ref}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className={`absolute top-3 right-3 z-10 flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-medium shadow-lg backdrop-blur-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:top-4 sm:right-4 ${
          open ? 'bg-accent text-on-accent' : 'bg-surface/85 text-fg hover:bg-surface'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden
          className="h-5 w-5"
        >
          <path d="M4 7h8M18 7h2M4 17h2M12 17h8M15 4.5v5M9 14.5v5" />
        </svg>
        Room options
      </button>
      {open && (
        <div
          id={panelId}
          className="flex flex-col gap-4 border-b border-line bg-surface p-4 lg:absolute lg:top-0 lg:left-[calc(100%+1.5rem)] lg:z-10 lg:w-84 lg:rounded-2xl lg:border lg:shadow-xl"
        >
          <MenuGroup label="Look from">
            <Chip selected={!fromCouch} onClick={() => onChange({ fromCouch: false })}>
              Whole room
            </Chip>
            <Chip selected={fromCouch} onClick={() => onChange({ fromCouch: true })}>
              From the couch
            </Chip>
            {fromCouch && (
              <div className="w-full">
                <Slider
                  label="Couch to screen"
                  value={distance}
                  display={`${distance} ft`}
                  {...COUCH_FEET}
                  step={0.5}
                  onChange={feet => onChange({ distance: feet })}
                />
              </div>
            )}
          </MenuGroup>
          <MenuGroup label="Place the TV">
            <Chip
              selected={position.shift === 0 && position.height === TV_ON_MOUNT.height}
              onClick={() => onChange({ position: TV_ON_MOUNT })}
            >
              On mount
            </Chip>
            <Chip
              selected={position.shift === WALL_CENTER}
              onClick={() => onChange({ position: { ...position, shift: WALL_CENTER } })}
            >
              Centered
            </Chip>
            <Chip selected={position.height === eyeLevel.height} onClick={() => onChange({ position: eyeLevel })}>
              Eye level
            </Chip>
          </MenuGroup>
          <MenuGroup label="Show">
            <Chip selected={stand} onClick={() => onChange({ stand: !stand })}>
              TV stand
            </Chip>
            <Chip
              selected={stand && pc}
              onClick={() => onChange(stand && pc ? { pc: false } : { pc: true, stand: true })}
            >
              Computer
            </Chip>
            {stand && pc && (
              <Chip
                selected={pcSide === 'left'}
                onClick={() => onChange({ pcSide: pcSide === 'left' ? 'right' : 'left' })}
              >
                Computer on the left
              </Chip>
            )}
            <Chip
              selected={stand && ps5}
              onClick={() => onChange(stand && ps5 ? { ps5: false } : { ps5: true, stand: true })}
            >
              PS5
            </Chip>
            <Chip selected={person} onClick={() => onChange({ person: !person })}>
              5&apos;10&quot; person
            </Chip>
            <Chip selected={oldTv} onClick={() => onChange({ oldTv: !oldTv })}>
              Outline the TV from the tour
            </Chip>
          </MenuGroup>
          <MenuGroup label="Room">
            <Chip selected={night} onClick={() => onChange({ night: !night })}>
              Night
            </Chip>
            <Chip selected={screenOn} onClick={() => onChange({ screenOn: !screenOn })}>
              Screen on
            </Chip>
            <Chip selected={lowCeiling} onClick={() => onChange({ lowCeiling: !lowCeiling })}>
              8-ft wall
            </Chip>
          </MenuGroup>
        </div>
      )}
    </div>
  );
};
