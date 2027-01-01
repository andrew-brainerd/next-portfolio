import { RoomMenu } from '@/components/madison/tv/RoomMenu';
import { RoomScene } from '@/components/madison/tv/RoomScene';
import { GAMING_PC, PS5, SEATED_EYE_HEIGHT } from '@/constants/madisonTv';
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
    <div className="relative">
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
      <RoomMenu state={state} position={position} eyeLevel={eyeLevel} onChange={onChange} />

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
