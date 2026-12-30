import type { ReactNode } from 'react';

import { RoomScene } from '@/components/madison/tv/RoomScene';
import { Chip, Slider } from '@/components/madison/tv/TvUI';
import { COUCH_FEET, GAMING_PC, PS5, SEATED_EYE_HEIGHT, TV_ON_MOUNT, WALL_CENTER } from '@/constants/madisonTv';
import type { MadisonTv, TvPosition, TvShowroomState } from '@/types/madisonTv';
import {
  clampPosition,
  formatTvPrice,
  pcSpot,
  roomScale,
  standGap,
  storePrice,
  storesAtBestPrice
} from '@/utils/madisonTv';

interface StageButtonProps {
  label: string;
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}

const StageButton = ({ label, pressed, onClick, children }: StageButtonProps) => (
  <button
    type="button"
    aria-pressed={pressed}
    aria-label={label}
    title={label}
    onClick={onClick}
    className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-sm font-medium shadow-lg backdrop-blur-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
      pressed ? 'bg-accent text-on-accent' : 'bg-surface/85 text-fg hover:bg-surface'
    }`}
  >
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="h-5 w-5"
    >
      {children}
    </svg>
    <span className="hidden xl:inline">{label}</span>
  </button>
);

// Less spare room than this, in inches, is called tight
const TIGHT = 2;

const pcVerdict = ({ floor, fits }: ReturnType<typeof pcSpot>) => {
  if (!fits) return 'The computer doesn’t fit';
  return floor - GAMING_PC.width < TIGHT ? 'The computer only just fits' : 'The computer fits';
};

const uprightNote = (gap: number) => {
  if (gap < PS5.width) return ` Upright it’s ${PS5.width}″, too tall to go here.`;
  return gap - PS5.width < TIGHT ? ` Upright it’s ${PS5.width}″, a tight squeeze.` : null;
};

interface TvStageProps {
  tv: MadisonTv;
  state: TvShowroomState;
  position: TvPosition;
  // Inches above the floor the bottom of the TV has to clear
  lowest: number;
  onChange: (change: Partial<TvShowroomState>) => void;
}

export const TvStage = ({ tv, state, position, lowest, onChange }: TvStageProps) => {
  const { night, screenOn, person, lowCeiling, fromCouch, oldTv, stand, pc, pcSide, ps5, distance } = state;
  const scale = roomScale(lowCeiling);
  const price = storePrice(tv);
  const floor = pcSpot(position.shift, scale, pcSide);
  const gap = standGap(tv.size, position, scale);
  const eyeLevel = clampPosition(tv.size * scale, { height: SEATED_EYE_HEIGHT * scale, shift: position.shift }, lowest);

  return (
    <div>
      <section
        aria-label="Living room"
        className={`relative overflow-hidden lg:rounded-2xl ${fromCouch ? 'aspect-[241/158]' : 'h-[26rem] sm:aspect-[241/158] sm:h-auto'}`}
      >
        <RoomScene
          tv={tv}
          position={position}
          night={night}
          screenOn={screenOn}
          person={person}
          lowCeiling={lowCeiling}
          oldTv={oldTv}
          stand={stand}
          pc={pc}
          pcSide={pcSide}
          ps5={ps5}
          lowest={lowest}
          couchFeet={fromCouch ? distance : null}
          onMove={next => onChange({ position: next })}
        />

        <div className="absolute inset-x-3 top-3 flex flex-wrap justify-end gap-2 sm:inset-x-4 sm:top-4">
          <StageButton label="Night" pressed={night} onClick={() => onChange({ night: !night })}>
            <path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500Z" />
          </StageButton>
          <StageButton label="Screen" pressed={screenOn} onClick={() => onChange({ screenOn: !screenOn })}>
            <path d="M12 3v9M6.300 6.800a8 8 0 1 0 11.400 0" />
          </StageButton>
          <StageButton label={'5\'10"'} pressed={person} onClick={() => onChange({ person: !person })}>
            <path d="M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 10h8M12 10v5m0 0-2.500 6M12 15l2.500 6" />
          </StageButton>
          <StageButton label="8-ft wall" pressed={lowCeiling} onClick={() => onChange({ lowCeiling: !lowCeiling })}>
            <path d="M4 4h16M4 20h16M12 8v8m0-8-2.500 2.500M12 8l2.500 2.500M12 16l-2.500-2.500M12 16l2.500-2.500" />
          </StageButton>
          <StageButton
            label="On mount"
            pressed={position.shift === 0 && position.height === TV_ON_MOUNT.height}
            onClick={() => onChange({ position: TV_ON_MOUNT })}
          >
            <path d="M4 5h16v11H4zM12 16v4M8 20h8" />
          </StageButton>
          <StageButton
            label="Centered"
            pressed={position.shift === WALL_CENTER}
            onClick={() => onChange({ position: { ...position, shift: WALL_CENTER } })}
          >
            <path d="M3 4v16M21 4v16M8 9h8v6H8zM5 12h1M18 12h1" />
          </StageButton>
          <StageButton
            label="Eye level"
            pressed={position.height === eyeLevel.height}
            onClick={() => onChange({ position: eyeLevel })}
          >
            <path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12ZM12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z" />
          </StageButton>
        </div>

        {!fromCouch && !(stand && pc && pcSide === 'left') && (
          <div
            className={`${stand ? 'hidden sm:block ' : ''}absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] rounded-2xl bg-surface/85 px-4 py-3 shadow-lg backdrop-blur-md sm:bottom-5 sm:left-5 sm:px-5`}
          >
            <h2 className="font-oswald text-2xl leading-tight text-fg sm:text-3xl">
              {tv.brand} {tv.model}
            </h2>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-3 text-muted">
              <span className="font-oswald text-xl text-link sm:text-2xl">
                {price === null ? 'Unavailable' : formatTvPrice(price)}
              </span>
              <span className="text-sm">
                {[storesAtBestPrice(tv), `${tv.size}"`, `${tv.hz}Hz`].filter(Boolean).join(' · ')}
              </span>
            </p>
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 pt-3 lg:px-0">
        <div role="group" aria-label="Where you are looking from" className="flex gap-2">
          <Chip selected={!fromCouch} onClick={() => onChange({ fromCouch: false })}>
            Whole room
          </Chip>
          <Chip selected={fromCouch} onClick={() => onChange({ fromCouch: true })}>
            From the couch
          </Chip>
        </div>
        <Chip selected={stand} onClick={() => onChange({ stand: !stand })}>
          TV stand
        </Chip>
        <Chip selected={stand && pc} onClick={() => onChange(stand && pc ? { pc: false } : { pc: true, stand: true })}>
          Computer
        </Chip>
        {stand && pc && (
          <Chip selected={pcSide === 'left'} onClick={() => onChange({ pcSide: pcSide === 'left' ? 'right' : 'left' })}>
            Computer on the left
          </Chip>
        )}
        <Chip
          selected={stand && ps5}
          onClick={() => onChange(stand && ps5 ? { ps5: false } : { ps5: true, stand: true })}
        >
          PS5
        </Chip>
        <Chip selected={oldTv} onClick={() => onChange({ oldTv: !oldTv })}>
          Outline the TV from the tour
        </Chip>
        {fromCouch && (
          <div className="min-w-48 flex-1">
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
      </div>
      {stand && (pc || ps5) && (
        <div aria-live="polite" className="px-4 pt-3 text-sm text-muted lg:px-0">
          {pc && (
            <p className={floor.fits ? undefined : 'text-danger'}>
              {pcVerdict(floor)}: it’s {GAMING_PC.width}″ wide, and there’s about {Math.max(0, floor.floor).toFixed(0)}″
              between the stand and
              {pcSide === 'left' ? ' the end of the wall' : ' the fireplace base'}.
              {!floor.fits && ` Move the TV and stand ${pcSide === 'left' ? 'right' : 'left'}.`}
            </p>
          )}
          {ps5 && (
            <p>
              The PS5 is {PS5.height}″ high lying flat, and there’s {gap.toFixed(1)}″ between the stand and the TV.
              {uprightNote(gap)}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
