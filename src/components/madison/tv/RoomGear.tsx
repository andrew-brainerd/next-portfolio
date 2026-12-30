import { useId } from 'react';

import { GAMING_PC, PS5, TV_STAND } from '@/constants/madisonTv';
import { roomCamera } from '@/utils/madisonTv';

type Point = [x: number, height: number, depth: number];

/** Draws a flat face from corners in inches: right of the stand's center, above the floor, and out from the wall. */
const facePath = (couchFeet: number | null) => {
  const { away, height: eye } = roomCamera(couchFeet);
  return (...corners: Point[]) =>
    `M${corners
      .map(([x, height, depth]) => {
        const nearer = away / (away - depth);
        return `${(x * nearer).toFixed(2)} ${(eye * (nearer - 1) - height * nearer).toFixed(2)}`;
      })
      .join('L')}Z`;
};

const frontOf = (couchFeet: number | null, depth: number) => {
  const { away, height: eye } = roomCamera(couchFeet);
  const nearer = away / (away - depth);
  return `translate(0 ${(eye * (nearer - 1)).toFixed(3)}) scale(${nearer.toFixed(4)})`;
};

interface GamingPcProps {
  couchFeet: number | null;
  // Inches from the stand's center to the left side of the case
  left: number;
}

/** A white HYTE Y70: glass on its left side, the angled corner and most of the front, and a solid right side. */
export const GamingPc = ({ couchFeet, left }: GamingPcProps) => {
  const blur = useId();
  const face = facePath(couchFeet);
  const { width, height, depth, fromWall } = GAMING_PC;
  const right = left + width;
  const front = fromWall + depth;
  const corner = 3.4;
  const glassRight = right - 4;
  const base = 2;
  const rim = height - 1;
  return (
    <g>
      <path
        d={face(
          [left - 0.4, 0, fromWall],
          [right + 0.4, 0, fromWall],
          [right + 0.4, 0, front + 0.4],
          [left - 0.4, 0, front + 0.4]
        )}
        fill="#000"
        opacity=".4"
      />
      <filter id={blur} x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="1.1" />
      </filter>
      <path
        d={face([left, 0, 0], [left, height, 0], [right, height, 0], [right, 0, 0])}
        fill="#000"
        opacity=".45"
        filter={`url(#${blur})`}
      />
      {left > 0 ? (
        <>
          <path
            d={face(
              [left, 0, fromWall],
              [left, height, fromWall],
              [left, height, front - corner],
              [left, 0, front - corner]
            )}
            fill="#c9cbd1"
          />
          <path
            d={face(
              [left, base, fromWall + 1],
              [left, rim, fromWall + 1],
              [left, rim, front - corner],
              [left, base, front - corner]
            )}
            fill="#3a3566"
          />
        </>
      ) : (
        <path
          d={face([right, 0, fromWall], [right, height, fromWall], [right, height, front], [right, 0, front])}
          fill="#c9cbd1"
        />
      )}
      <path
        d={face(
          [left, 0, front - corner],
          [left, height, front - corner],
          [left + corner, height, front],
          [left + corner, 0, front]
        )}
        fill="#e9eaee"
      />
      <path
        d={face(
          [left, base, front - corner],
          [left, rim, front - corner],
          [left + corner, rim, front],
          [left + corner, base, front]
        )}
        fill="#2f2c55"
      />
      <path
        d={face(
          [left, height, fromWall],
          [right, height, fromWall],
          [right, height, front],
          [left + corner, height, front],
          [left, height, front - corner]
        )}
        fill="#f8f8fa"
      />
      <g transform={frontOf(couchFeet, front)}>
        <rect x={left + corner} y={-height} width={width - corner} height={height} fill="#e9eaee" />
        <rect x={left + corner} y={-rim} width={glassRight - left - corner} height={rim - base} fill="#1d1b33" />
        <circle cx={left + 5.9} cy={-rim + 3.4} r="1.900" fill="#15151f" stroke="#7f7bff" strokeWidth=".45" />
        <circle cx={left + 5.9} cy={-rim + 3.4} r=".6" fill="#7f7bff" />
        <rect
          x={left + 4.2}
          y={-10}
          width="3.800"
          height="6.600"
          rx=".3"
          fill="#0f1014"
          stroke="#4b4d59"
          strokeWidth=".2"
        />
        {[-8.4, -5].map(y => (
          <circle key={y} cx={left + 6.1} cy={y} r="1.300" fill="#23242c" stroke="#5fd0ff" strokeWidth=".2" />
        ))}
        <path d={`M${left + corner + 0.4} ${-rim + 0.4}h1.500l-1.500 9z`} fill="#fff" opacity=".12" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
          <rect
            key={i}
            x={glassRight + 0.9}
            y={-rim + 1.6 + i * 1.7}
            width="2.200"
            height=".5"
            rx=".25"
            fill="#a9acb5"
          />
        ))}
      </g>
    </g>
  );
};

interface PlayStationProps {
  couchFeet: number | null;
}

/** An original PS5, the largest one, lying flat in the middle of the stand. */
export const PlayStation = ({ couchFeet }: PlayStationProps) => {
  const face = facePath(couchFeet);
  const { width, height, depth, fromWall } = PS5;
  const half = width / 2;
  const top = TV_STAND.height + height;
  const front = fromWall + depth;
  return (
    <g>
      <path
        d={face([-half, top, fromWall], [half, top, fromWall], [half, top - 0.3, front], [-half, top - 0.3, front])}
        fill="#fbfbfd"
      />
      <g transform={`${frontOf(couchFeet, front)} translate(0 ${-TV_STAND.height})`}>
        <rect x={-half} y="-.250" width={width} height=".4" fill="#000" opacity=".25" />
        <rect x={-half + 0.5} y={-height + 0.7} width={width - 1} height={height - 1.3} fill="#141519" />
        <path
          d={`M${-half} ${-height + 0.3}H${half}V${-height + 0.9}Q0 ${-height + 1.7} ${-half} ${-height + 1.1}Z`}
          fill="#e4e5ea"
        />
        <path d={`M${-half}-.200H${half}V-1.300Q0-.500${-half}-.900Z`} fill="#d3d5dc" />
        <path
          d={`M${-half + 0.7} ${-height + 1.3}Q0 ${-height + 1.9} ${half - 0.7} ${-height + 1.1}`}
          fill="none"
          stroke="#4aa3ff"
          strokeWidth=".14"
        />
        <rect x="1.500" y="-1.900" width="5" height=".2" fill="#3a3c44" />
      </g>
    </g>
  );
};
