import { useId, useRef, useState } from 'react';

import { GamingPc, PlayStation } from '@/components/madison/tv/RoomGear';
import { TvSet } from '@/components/madison/tv/TvSet';
import { TvStand } from '@/components/madison/tv/TvStand';
import { OLD_TV, ROOM } from '@/constants/madisonTv';
import type { MadisonTv, PcSide, TvPosition } from '@/types/madisonTv';
import { clampPosition, couchView, pcSpot, roomScale, tvDimensions, tvName } from '@/utils/madisonTv';

const ROOM_BOX = { x: ROOM.left, y: ROOM.top, width: ROOM.width, height: ROOM.height };

const PERSON_GAP = 11;
const SOFA_EDGE = -50;

const WHOLE_ROOM = { x: ROOM.left, y: ROOM.top, width: ROOM.width };

// Everything the sofa in the photo doesn't cover
const BEHIND_SOFA = 'M-164-126H77V32H-48.600V2L-51 0-87-.500-92-10-97-16-164-18Z';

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
  oldTv: boolean;
  stand: boolean;
  pc: boolean;
  pcSide: PcSide;
  ps5: boolean;
  lowest: number;
  // Feet from the screen, or null to see the whole room
  couchFeet: number | null;
  onMove: (position: TvPosition) => void;
}

export const RoomScene = ({
  tv,
  position,
  night,
  screenOn,
  person,
  lowCeiling,
  oldTv,
  stand,
  pc,
  pcSide,
  ps5,
  lowest,
  couchFeet,
  onMove
}: RoomSceneProps) => {
  const room = useRef<SVGGElement>(null);
  const grab = useRef<TvPosition | null>(null);
  const id = useId();
  const scale = roomScale(lowCeiling);
  const size = tv.size * scale;
  const { width, height } = tvDimensions(size);
  const { shift, height: up } = position;
  const leftOfTv = shift - width / 2 - PERSON_GAP;
  const personAt = leftOfTv < SOFA_EDGE ? shift + width / 2 + PERSON_GAP : leftOfTv;

  const liveView =
    couchFeet === null ? WHOLE_ROOM : couchView(couchFeet, position, scale, stand ? up + height / 2 : undefined);
  // The view follows the TV, so it stays still during a drag
  const [heldView, setHeldView] = useState<typeof liveView | null>(null);
  const view = heldView ?? liveView;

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
    setHeldView(liveView);
    grab.current = { shift: shift - pointer.shift, height: up - pointer.height };
  };

  const drag = (event: React.PointerEvent) => {
    const pointer = grab.current && pointerInRoom(event);
    if (!pointer || !grab.current) return;
    const next = clampPosition(
      size,
      {
        shift: pointer.shift + grab.current.shift,
        height: pointer.height + grab.current.height
      },
      lowest
    );
    if (next.shift !== shift || next.height !== up) onMove(next);
  };

  const endDrag = () => {
    grab.current = null;
    setHeldView(null);
  };

  const nudge = (event: React.KeyboardEvent) => {
    const by = NUDGES[event.key];
    if (!by) return;
    event.preventDefault();
    onMove(clampPosition(size, { shift: shift + by.shift, height: up + by.height }, lowest));
  };

  return (
    <svg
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
        <clipPath id={`${id}-behind-sofa`}>
          <path d={BEHIND_SOFA} />
        </clipPath>
      </defs>

      <g
        ref={room}
        className="transition-transform duration-500 motion-reduce:transition-none"
        style={{
          transform: `translate(${ROOM.left}px, ${ROOM.top}px) scale(${ROOM.width / view.width}) translate(${-view.x}px, ${-view.y}px)`
        }}
      >
        <image href={ROOM.photo} {...ROOM_BOX} preserveAspectRatio="none" />

        {stand && (
          <g clipPath={`url(#${id}-behind-sofa)`}>
            <g transform={`translate(${shift} 0) scale(${scale})`}>
              <TvStand couchFeet={couchFeet} />
              {pc && <GamingPc couchFeet={couchFeet} left={pcSpot(shift, scale, pcSide).left} />}
              {ps5 && <PlayStation couchFeet={couchFeet} />}
            </g>
          </g>
        )}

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

        {oldTv && (
          <g className="pointer-events-none" transform={`translate(${OLD_TV.shift} ${-OLD_TV.up})`}>
            {['#000', '#fff'].map(color => (
              <rect
                key={color}
                x={-OLD_TV.width / 2}
                y={-OLD_TV.height / 2}
                width={OLD_TV.width}
                height={OLD_TV.height}
                fill="none"
                stroke={color}
                strokeWidth={color === '#000' ? 1.1 : 0.6}
                strokeDasharray={color === '#000' ? undefined : '2.5 1.5'}
              />
            ))}
            <rect x={OLD_TV.width / 2 - 23} y={-OLD_TV.height / 2} width="23" height="5" fill="#000" />
            <text
              x={OLD_TV.width / 2 - 11.5}
              y={-OLD_TV.height / 2 + 3.6}
              fontSize="3"
              letterSpacing="0"
              textAnchor="middle"
              fill="#fff"
            >
              TV on the tour
            </text>
          </g>
        )}
      </g>
    </svg>
  );
};
