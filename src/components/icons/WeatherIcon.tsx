import { SVGAttributes, memo } from 'react';

import type { ConditionKind } from '@/utils/weather';

interface WeatherIconProps extends SVGAttributes<SVGElement> {
  kind: ConditionKind;
  isDay?: boolean;
}

const CLOUD = 'M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z';
const CLOUD_TOP = 'M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24';

const PATHS: Record<Exclude<ConditionKind, 'clear'>, string[]> = {
  cloudy: [CLOUD],
  fog: [CLOUD_TOP, 'M16 17H7', 'M17 21H9'],
  rain: [CLOUD_TOP, 'M16 14v6', 'M8 14v6', 'M12 16v6'],
  snow: [CLOUD_TOP, 'M8 15h.01', 'M8 19h.01', 'M12 17h.01', 'M12 21h.01', 'M16 15h.01', 'M16 19h.01'],
  storm: [CLOUD_TOP, 'm13 12-3 5h4l-3 5']
};

function SvgIcon({ kind, isDay = true, ...props }: WeatherIconProps) {
  return (
    <svg
      height="1em"
      viewBox="0 0 24 24"
      width="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {kind === 'clear' ? (
        isDay ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          </>
        ) : (
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        )
      ) : (
        PATHS[kind].map(d => <path key={d} d={d} />)
      )}
    </svg>
  );
}

export const WeatherIcon = memo(SvgIcon);
