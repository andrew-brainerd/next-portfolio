import { useId, useRef } from 'react';

import { TvSet } from '@/components/madison/tv/TvSet';
import { ROOM } from '@/constants/madisonTv';
import type { MadisonTv, TvPosition } from '@/types/madisonTv';
import { clampPosition, roomScale, tvDimensions, tvName } from '@/utils/madisonTv';

const ROOM_BOX = { x: ROOM.left, y: ROOM.top, width: ROOM.width, height: ROOM.height };

const PERSON_GAP = 11;
const SOFA_EDGE = -50;

const NUDGES: Record<string, TvPosition> = {
  ArrowLeft: { shift: -2, height: 0 },
  ArrowRight: { shift: 2, height: 0 },
  ArrowUp: { shift: 0, height: 2 },
  ArrowDown: { shift: 0, height: -2 }
};

interface RoomSceneProps {
  tv: MadisonTv;
  position: TvPosition;
  night: boolean;
  screenOn: boolean;
  person: boolean;
  lowCeiling: boolean;
  onMove: (position: TvPosition) => void;
}

export const RoomScene = ({ tv, position, night, screenOn, person, lowCeiling, onMove }: RoomSceneProps) => {
  const room = useRef<SVGSVGElement>(null);
  const grab = useRef<TvPosition | null>(null);
  const id = useId();
  const scale = roomScale(lowCeiling);
  const size = tv.size * scale;
  const { width, height } = tvDimensions(size);
  const { shift, height: up } = position;
  const leftOfTv = shift - width / 2 - PERSON_GAP;
  const personAt = leftOfTv < SOFA_EDGE ? shift + width / 2 + PERSON_GAP : leftOfTv;

  const pointerInRoom = (event: React.PointerEvent): TvPosition | null => {
    const matrix = room.current?.getScreenCTM();
    if (!matrix) return null;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return { shift: x, height: -y };
  };

  const startDrag = (event: React.PointerEvent<SVGGElement>) => {
    const pointer = pointerInRoom(event);
    if (!pointer) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    grab.current = { shift: shift - pointer.shift, height: up - pointer.height };
  };

  const drag = (event: React.PointerEvent) => {
    const pointer = grab.current && pointerInRoom(event);
    if (!pointer || !grab.current) return;
    const next = clampPosition(size, {
      shift: pointer.shift + grab.current.shift,
      height: pointer.height + grab.current.height
    });
    if (next.shift !== shift || next.height !== up) onMove(next);
  };

  const endDrag = () => {
    grab.current = null;
  };

  const nudge = (event: React.KeyboardEvent) => {
    const by = NUDGES[event.key];
    if (!by) return;
    event.preventDefault();
    onMove(clampPosition(size, { shift: shift + by.shift, height: up + by.height }));
  };

  return (
    <svg
      ref={room}
      viewBox={`${ROOM.left} ${ROOM.top} ${ROOM.width} ${ROOM.height}`}
      preserveAspectRatio="xMaxYMid slice"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop stopColor="#8db8ff" stopOpacity=".55" />
          <stop offset="1" stopColor="#8db8ff" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-soft`} x="-30%" y="-30%" width="160%" height="180%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
      </defs>

      <image href={ROOM.photo} {...ROOM_BOX} preserveAspectRatio="none" />

      {person && (
        <g fill="#56636f" opacity=".85" transform={`translate(${personAt} 5) scale(${scale})`}>
          <circle cx="0" cy="-65.5" r="4.6" />
          <path d="M-8-56Q-8-59.500-4-59.500H4Q8-59.500 8-56L9-33H5.500L5-52 4.500-31 4 0H.6L0-29-.6 0H-4L-4.500-31-5-52-5.500-33H-9Z" />
        </g>
      )}

      {night && <rect {...ROOM_BOX} fill="#2b304c" className="mix-blend-multiply" />}
      {night && screenOn && (
        <g className="mix-blend-screen">
          <ellipse cx={shift} cy={-up} rx={width * 1.05} ry={height * 1.35} fill={`url(#${id}-glow)`} />
          <ellipse cx={shift - 6} cy="14" rx="74" ry="15" fill={`url(#${id}-glow)`} opacity=".45" />
        </g>
      )}

      <g
        role="application"
        aria-label={`${tvName(tv)} on the wall. Drag it, or use the arrow keys.`}
        tabIndex={0}
        transform={`translate(${shift} ${-up})`}
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={nudge}
        className="group cursor-grab touch-none focus:outline-none active:cursor-grabbing"
      >
        <rect
          x={-width / 2 - 1.5}
          y={-height / 2 + 2}
          width={width}
          height={height + 1}
          fill="#000"
          opacity={night ? 0.7 : 0.42}
          filter={`url(#${id}-soft)`}
        />
        <g transform={`scale(${scale})`}>
          <TvSet tv={tv} night={night} on={screenOn} />
        </g>
        <rect
          x={-width / 2 - 1}
          y={-height / 2 - 1}
          width={width + 2}
          height={height + 2}
          rx="1"
          fill="none"
          strokeWidth=".8"
          className="stroke-transparent group-focus-visible:stroke-focus"
        />
      </g>
    </svg>
  );
};
