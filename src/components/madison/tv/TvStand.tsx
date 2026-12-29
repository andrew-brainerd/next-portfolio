import { SEATED_EYE_HEIGHT, TV_STAND } from '@/constants/madisonTv';

// Roughly where the tour video was filmed from, in inches
const TOUR_CAMERA = { away: 240, height: 60 };

const { width: WIDTH, height: HEIGHT, depth: DEPTH } = TV_STAND;
const LEFT = -WIDTH / 2;
const TOP_THICKNESS = 1.3;
const LEG = 2.4;
const SHELF = 16;
const DRAWER_BOTTOM = 5.5;
const FRAME = '#2b2c30';

interface TvStandProps {
  // Feet from the screen, or null for the whole room
  couchFeet: number | null;
}

/** The stand in inches with its back on the wall, and the floor at the origin. The front is nearer, so it looks larger. */
export const TvStand = ({ couchFeet }: TvStandProps) => {
  const camera = couchFeet === null ? TOUR_CAMERA : { away: couchFeet * 12, height: SEATED_EYE_HEIGHT };
  const nearer = camera.away / (camera.away - DEPTH);
  const drop = camera.height * (nearer - 1);
  const surface = (height: number, inset = 0) => {
    const left = LEFT + inset;
    const front = drop - height * nearer;
    return `M${left} ${-height}H${-left}L${-left * nearer} ${front}H${left * nearer}Z`;
  };

  return (
    <g>
      <path d={surface(0)} fill="#000" opacity=".4" />
      {[LEFT + 0.6, -LEFT - LEG - 0.6].map(x => (
        <rect key={x} x={x} y={-HEIGHT + 3} width={LEG} height={HEIGHT - 3} fill="#1d1e21" />
      ))}
      <path d={surface(SHELF, 1)} fill="#37383d" />
      <rect x="-1" y={-HEIGHT + 3} width="2" height={HEIGHT - SHELF - 1.5} fill="#232428" />
      <path d={surface(HEIGHT)} fill="#f1efeb" />

      <g transform={`translate(0 ${drop}) scale(${nearer})`}>
        <rect x={LEFT} y={-HEIGHT} width={WIDTH} height={TOP_THICKNESS} fill="#d9d6d0" />
        <rect x={LEFT + 0.6} y={-HEIGHT + TOP_THICKNESS} width={WIDTH - 1.2} height="1.5" fill={FRAME} />
        <rect x={LEFT + 0.6} y={-SHELF} width={WIDTH - 1.2} height={SHELF - DRAWER_BOTTOM + 1} fill={FRAME} />
        {[-1, 1].map(side => (
          <g key={side} transform={`translate(${(side * (WIDTH - LEG * 2)) / 4} 0)`}>
            <rect
              x="-16.200"
              y={-SHELF + 0.8}
              width="32.400"
              height={SHELF - DRAWER_BOTTOM - 1}
              fill="#34353a"
              stroke="#17181a"
              strokeWidth=".25"
            />
            <rect x="-3.500" y={-SHELF + 4.6} width="7" height=".7" rx=".3" fill="#b08d55" />
          </g>
        ))}
        {[LEFT + 0.6, -LEFT - LEG - 0.6].map(x => (
          <rect key={x} x={x} y={-HEIGHT + TOP_THICKNESS} width={LEG} height={HEIGHT - TOP_THICKNESS} fill="#303136" />
        ))}
        <rect x="-.8" y={-DRAWER_BOTTOM + 1} width="1.600" height={DRAWER_BOTTOM - 1} fill="#232428" />
      </g>
    </g>
  );
};
