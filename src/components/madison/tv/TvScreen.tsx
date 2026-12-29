import { useId } from 'react';

import type { MadisonTv } from '@/types/madisonTv';

const GLOW = [0.85, 0.4, 0.16, 0.07] as const;
const BLACKS = ['#23262d', '#0e1014', '#06070a', '#030406'] as const;
const STARS = Array.from({ length: 38 }, (_, i) => ({
  x: (i * i * 131 + i * 397) % 1600,
  y: (i * i * 67 + i * 173) % 520,
  r: 2 + (i % 3)
}));

interface SceneProps {
  tv: MadisonTv;
}

const NightScene = ({ tv }: SceneProps) => {
  const glow = useId();
  return (
    <>
      <defs>
        <radialGradient id={glow}>
          <stop offset=".15" stopColor="#cfe6ff" stopOpacity={GLOW[tv.dimming]} />
          <stop offset="1" stopColor="#cfe6ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill={BLACKS[tv.dimming]} />
      <circle cx="1120" cy="250" r="430" fill={`url(#${glow})`} />
      <circle cx="1120" cy="250" r="95" fill="#fdf8e4" />
      <circle cx="1090" cy="225" r="18" fill="#e4dcc0" />
      <circle cx="1150" cy="285" r="26" fill="#e4dcc0" />
      {STARS.map(({ x, y, r }) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" />
      ))}
      <path d="M0 640 260 470 520 650 800 500 1080 670 1340 520 1600 640V900H0Z" fill="#10151f" />
      <path d="M0 740Q400 660 800 750T1600 720V900H0Z" fill="#080b11" />
      <circle cx="420" cy="700" r="190" fill={`url(#${glow})`} opacity=".8" />
      <path d="M340 780V690L420 625 500 690V780Z" fill="#05070b" />
      <rect x="398" y="700" width="44" height="46" fill="#ffc75a" />
    </>
  );
};

const GameScene = ({ tv }: SceneProps) => {
  const sky = useId();
  return (
    <>
      <defs>
        <linearGradient id={sky} x2="0" y2="1">
          <stop stopColor="#1687c9" />
          <stop offset="1" stopColor="#ffd49a" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${sky})`} />
      <circle cx="1130" cy="330" r="80" fill="#fff3c4" />
      <path d="M0 470 220 300 400 430 640 240 880 440 1130 350 1600 480V560H0Z" fill="#3f6f93" />
      <path d="M0 500Q380 420 800 490T1600 460V900H0Z" fill="#e08a3c" />
      <path d="M0 590Q300 520 640 540L0 900Z" fill="#b85c2a" />
      <path d="M740 488H830L1500 900H90Z" fill="#363a42" />
      <path d="M740 488 90 900H20L730 488ZM830 488 1500 900H1580L842 488Z" fill="#f6f1e6" />
      <path d="M785 490V900" stroke="#fff" strokeWidth="16" strokeDasharray="70 70" />
      <path d="M1190 610l60-190 60 190zM1330 700l80-250 80 250zM300 580l42-140 42 140z" fill="#1f6b4a" />
      <ellipse cx="780" cy="835" rx="250" ry="26" fill="#0006" />
      <path d="M560 800V715L620 690 665 610H895L940 690 1000 715V800Z" fill="#e6273c" />
      <path d="M655 688 690 630H870L905 688Z" fill="#10202c" />
      <path d="M580 725h90v26h-90zM890 725h90v26h-90z" fill="#ffd0c0" />
      <path d="M580 795h85v42h-85zM895 795h85v42h-85z" fill="#15171b" />
      <g fontWeight="600" fill="#fff" textRendering="geometricPrecision" className="font-oswald">
        <text x="60" y="110" fontSize="70">
          Lap 2/3
        </text>
        <text x="1540" y="110" fontSize="70" textAnchor="end">
          {tv.hz}Hz
        </text>
      </g>
    </>
  );
};

interface TvScreenProps extends React.SVGProps<SVGSVGElement> {
  tv: MadisonTv;
  night?: boolean;
  on?: boolean;
}

export const TvScreen = ({ tv, night = false, on = true, ...props }: TvScreenProps) => (
  <svg viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden {...props}>
    <rect width="1600" height="900" fill="#08090a" />
    {on && (night ? <NightScene tv={tv} /> : <GameScene tv={tv} />)}
    {!night && (
      <path
        d="M960 0H1160L1010 900H810ZM1220 0H1440L1290 900H1070Z"
        fill="#d9f4ff"
        opacity={tv.glare * (on ? 0.35 : 0.6)}
      />
    )}
  </svg>
);
