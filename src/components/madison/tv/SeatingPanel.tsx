import { Slider } from '@/components/madison/tv/TvUI';
import { COUCH_FEET } from '@/constants/madisonTv';
import type { MadisonTv } from '@/types/madisonTv';
import { fillAdvice, tvDimensions, viewingAngles } from '@/utils/madisonTv';

const LEVEL_DEGREES = 3;
const TIRING_DEGREES = 9;

const tiltAdvice = (tilt: number) => {
  if (Math.abs(tilt) < LEVEL_DEGREES) return 'The screen center is close to seated eye level.';
  const look = `You would look ${tilt > 0 ? 'up' : 'down'} about ${Math.abs(Math.round(tilt))}° at the center of the screen`;
  return tilt > TIRING_DEGREES
    ? `${look}, which can tire your neck in long sessions. A lower mount would help.`
    : `${look}.`;
};

interface SeatingPanelProps {
  tv: MadisonTv;
  screenHeight: number;
  distance: number;
  onDistance: (feet: number) => void;
}

export const SeatingPanel = ({ tv, screenHeight, distance, onDistance }: SeatingPanelProps) => {
  const { fill, tilt } = viewingAngles(tv.size, distance, screenHeight);
  const couchY = 40 + distance * 15.5;
  const screen = tvDimensions(tv.size).width * 1.29;
  const left = 260 - screen / 2;

  return (
    <section className="mt-8 grid items-center gap-6 rounded-xl border border-line bg-surface p-5 md:grid-cols-2 md:p-8">
      <div>
        <h2 className="mb-4 font-oswald text-2xl text-fg">How far back will you sit?</h2>
        <Slider
          label="Couch to screen"
          value={distance}
          display={`${distance} ft`}
          {...COUCH_FEET}
          step={0.5}
          onChange={onDistance}
        />
        <p className="mt-2 font-oswald text-6xl text-fg">{Math.round(fill)}°</p>
        <p className="mt-2 text-fg">
          of your view is filled by the {tv.size}-inch {tv.brand}. {fillAdvice(fill)}
        </p>
        <p className="mt-2 text-sm text-muted">{tiltAdvice(tilt)}</p>
      </div>
      <svg viewBox="0 0 520 385" role="img" aria-label="The couch and screen from above" className="h-auto w-full">
        <path d={`M260 ${couchY}L${left} 34H${left + screen}Z`} className="fill-accent" opacity=".28" />
        <path d="M20 22H500" strokeWidth="6" className="stroke-muted" />
        <rect x={left} y="26" width={screen} height="9" className="fill-accent" />
        <g className="fill-subtle">
          <rect x="195" y={couchY - 4} width="130" height="34" rx="6" />
          <rect x="185" y={couchY - 16} width="18" height="46" rx="6" />
          <rect x="317" y={couchY - 16} width="18" height="46" rx="6" />
        </g>
        <circle cx="260" cy={couchY} r="11" className="fill-fg" />
      </svg>
    </section>
  );
};
