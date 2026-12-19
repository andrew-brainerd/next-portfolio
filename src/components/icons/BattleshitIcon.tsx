import { SVGAttributes, memo } from 'react';

function SvgIcon(props: SVGAttributes<SVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" {...props}>
      <path d="M11 2h2v9h-2zM8 11h8v2h2v4H6v-4h2zM4 18h16v3H4z" />
    </svg>
  );
}

export const BattleshitIcon = memo(SvgIcon);
