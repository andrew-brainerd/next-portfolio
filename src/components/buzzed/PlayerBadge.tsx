import { AnimalBadge } from '@/components/brain-trust/Avatar';
import { DEFAULT_BUZZER_COLOR } from '@/constants/buzzed';
import type { BuzzedLook } from '@/types/buzzed';

interface PlayerBadgeProps {
  player: BuzzedLook | undefined;
  className?: string;
}

// A player's animal on their buzzer color. A player from an older game or app has only the color.
export const PlayerBadge = ({ player, className = 'w-8' }: PlayerBadgeProps) => {
  const color = player?.color ?? DEFAULT_BUZZER_COLOR;
  return player?.avatar ? (
    <AnimalBadge id={player.avatar} fill={color} className={className} />
  ) : (
    <span aria-hidden className={`flex aspect-square shrink-0 items-center justify-center ${className}`}>
      <span className="size-2/5 rounded-full" style={{ backgroundColor: color }} />
    </span>
  );
};
