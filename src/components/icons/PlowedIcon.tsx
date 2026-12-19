import { SVGAttributes, memo } from 'react';

function SvgIcon(props: SVGAttributes<SVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" {...props}>
      <path d="M8 2h8v2h-3v9h5v5l-3 4H9l-3-4v-5h5V4H8z" />
    </svg>
  );
}

export const PlowedIcon = memo(SvgIcon);
