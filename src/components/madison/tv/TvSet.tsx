import { TvScreen } from '@/components/madison/tv/TvScreen';
import type { MadisonTv } from '@/types/madisonTv';
import { screenSize } from '@/utils/madisonTv';

const TAB = { width: 6, height: 0.7 };

interface TvSetProps {
  tv: MadisonTv;
  night: boolean;
  on?: boolean;
}

/** The TV in inches, with the center of its screen at the origin. */
export const TvSet = ({ tv, night, on = true }: TvSetProps) => {
  const { width, height } = screenSize(tv.size);
  const { side, bottom, color, tab } = tv.frame;
  const left = -width / 2 - side;
  const top = -height / 2 - side;
  const outerWidth = width + side * 2;
  const outerHeight = height + side + bottom;

  return (
    <g>
      {tab && (
        <rect
          x={-TAB.width / 2}
          y={top + outerHeight - 0.1}
          width={TAB.width}
          height={TAB.height}
          rx=".3"
          fill={color}
        />
      )}
      <rect x={left} y={top} width={outerWidth} height={outerHeight} rx=".35" fill={color} />
      <rect x={left} y={top} width={outerWidth} height=".12" fill="#fff" opacity=".35" />
      <rect x={left} y={top + outerHeight - 0.12} width={outerWidth} height=".12" fill="#000" opacity=".5" />
      <TvScreen tv={tv} night={night} on={on} x={-width / 2} y={-height / 2} width={width} height={height} />
      <text
        x={tv.brand === 'Hisense' ? -width / 2 + 0.6 : 0}
        y={height / 2 + bottom * 0.72}
        fontSize={bottom * 0.6}
        letterSpacing=".08"
        textAnchor={tv.brand === 'Hisense' ? 'start' : 'middle'}
        fill="#c9ccd1"
        opacity=".7"
      >
        {tv.brand === 'Hisense' ? 'Hisense' : tv.brand.toUpperCase()}
      </text>
    </g>
  );
};

interface TvThumbProps extends TvSetProps {
  className?: string;
}

/** Every thumbnail shares one scale, so a 100-inch set looks bigger than an 85. */
export const TvThumb = ({ className, ...set }: TvThumbProps) => (
  <svg viewBox="-45 -26 90 52" aria-hidden className={className}>
    <TvSet {...set} />
  </svg>
);
