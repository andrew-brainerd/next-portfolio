import { GPU_FASTEST } from '@/constants/gpu';

interface SpeedBarProps {
  speed: number;
}

export const SpeedBar = ({ speed }: SpeedBarProps) => (
  <div
    role="img"
    aria-label={`Speed ${speed}, where an RTX 3060 is 100`}
    title={`Speed ${speed}, where an RTX 3060 is 100`}
    className="h-1.5 overflow-hidden rounded-full bg-line"
  >
    <div className="h-full rounded-full bg-accent" style={{ width: `${(speed / GPU_FASTEST) * 100}%` }} />
  </div>
);
