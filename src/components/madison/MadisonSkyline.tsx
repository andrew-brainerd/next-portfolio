// x, width and height of each building, on either side of the capitol
const WEST = {
  far: [
    [150, 60, 46],
    [216, 44, 70],
    [266, 70, 52],
    [346, 50, 84],
    [404, 64, 60],
    [474, 40, 74]
  ],
  near: [
    [196, 54, 36],
    [306, 62, 48],
    [430, 48, 42]
  ]
} as const;
const EAST = {
  far: [
    [686, 46, 78],
    [738, 66, 58],
    [810, 48, 88],
    [864, 74, 54],
    [944, 42, 72],
    [992, 64, 44]
  ],
  near: [
    [716, 52, 46],
    [778, 60, 38],
    [902, 58, 50]
  ]
} as const;
// Repeated outward so the city still reaches both edges of a wide screen
const BLOCKS = [
  { ...WEST, shift: 0 },
  { ...EAST, shift: 0 },
  { ...EAST, shift: -912 },
  { ...WEST, shift: -742 },
  { ...WEST, shift: 912 },
  { ...EAST, shift: 742 },
  { ...EAST, shift: -1654 },
  { ...WEST, shift: -1484 },
  { ...WEST, shift: 1654 },
  { ...EAST, shift: 1484 }
] as const;
const SHORE = 190;
const RIPPLES = [
  [330, 206, 180],
  [610, 214, 240],
  [220, 226, 130],
  [780, 230, 200],
  [470, 240, 160],
  [-300, 210, 210],
  [-90, 236, 170],
  [1130, 208, 190],
  [1380, 228, 220],
  [-620, 224, 190],
  [-960, 208, 230],
  [-1240, 234, 170],
  [1720, 210, 200],
  [2040, 232, 180],
  [2300, 214, 210]
] as const;

/** The capitol between downtown and the lake, in the site's accent color. */
export const MadisonSkyline = ({ className }: { className?: string }) => (
  <svg viewBox="-1330 0 3860 250" preserveAspectRatio="xMidYMax slice" aria-hidden className={className}>
    <circle cx="820" cy="78" r="44" className="fill-accent" opacity=".22" />
    <g className="fill-accent" opacity=".22">
      {BLOCKS.flatMap(({ far, shift }) =>
        far.map(([x, width, height]) => (
          <rect key={x + shift} x={x + shift} y={SHORE - height} width={width} height={height} />
        ))
      )}
    </g>
    <g className="fill-accent" opacity=".38">
      {BLOCKS.flatMap(({ near, shift }) =>
        near.map(([x, width, height]) => (
          <rect key={x + shift} x={x + shift} y={SHORE - height} width={width} height={height} />
        ))
      )}
    </g>
    <g className="fill-accent">
      <path d="M598.5 22h3v16h-3z" />
      <path d="M592 38h16v14h-16z" />
      <path d="M560 96c0-26 17-44 40-44s40 18 40 44z" />
      <path d="M554 96h92v6h-92z" />
      <path d="M562 102h76v26h-76z" opacity=".75" />
      <path d="M548 128h104v8H548z" />
      <path d="M500 150l50-14h100l50 14v40H500z" opacity=".85" />
      <path d="M560 150l40-18 40 18z" />
    </g>
    <g className="fill-canvas" opacity=".55">
      {[568, 579, 590, 601, 612, 623].map(x => (
        <rect key={x} x={x} y="106" width="6" height="20" rx="3" />
      ))}
      {[566, 580, 594, 608, 622].map(x => (
        <rect key={x} x={x} y="156" width="7" height="30" />
      ))}
      {[512, 526, 540, 653, 667, 681].map(x => (
        <rect key={x} x={x} y="162" width="7" height="12" />
      ))}
    </g>
    <rect x="-1330" y={SHORE} width="3860" height="60" className="fill-accent" opacity=".16" />
    <g className="stroke-accent" strokeWidth="2" strokeLinecap="round" opacity=".45">
      {RIPPLES.map(([x, y, width]) => (
        <path key={x} d={`M${x} ${y}h${width}`} />
      ))}
    </g>
  </svg>
);
