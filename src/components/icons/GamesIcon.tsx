import { SVGAttributes, memo } from 'react';

function SvgIcon(props: SVGAttributes<SVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fillRule="evenodd" {...props}>
      <path d="M2 6h20v12H2zM6 9v2H4v2h2v2h2v-2h2v-2H8V9zM14 12h2v2h-2zM17 10h2v2h-2z" />
    </svg>
  );
}

export const GamesIcon = memo(SvgIcon);
