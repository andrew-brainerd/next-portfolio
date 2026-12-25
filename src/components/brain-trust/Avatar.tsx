import { BRAIN_TRUST_AVATAR_COLORS, BRAIN_TRUST_AVATAR_RING, BRAIN_TRUST_AVATARS } from '@/constants/brainTrust';
import type { BrainTrustAnimals, BrainTrustPlayer } from '@/types/brainTrust';

type Look = Pick<BrainTrustPlayer, 'avatar' | 'avatarColor'>;

interface AvatarProps {
  player: Look | undefined;
  // The game's drawing style; games made before the setting have none and use the stickers.
  animals: BrainTrustAnimals | undefined;
  className: string;
}

// The color behind a player's animal: the one they picked, or the animal's usual one.
export const avatarColorId = ({ avatar, avatarColor }: Look) =>
  avatarColor ?? BRAIN_TRUST_AVATARS.find(a => a.id === avatar)?.color;

interface AnimalBadgeProps {
  id: string;
  fill: string | undefined;
  animals?: BrainTrustAnimals;
  className: string;
}

export const AnimalBadge = ({ id, fill, animals, className }: AnimalBadgeProps) => (
  <svg viewBox="0 0 512 512" aria-hidden className={`aspect-square shrink-0 ${className}`}>
    <circle cx="256" cy="256" r="247" strokeWidth="16" stroke={BRAIN_TRUST_AVATAR_RING} fill={fill} />
    <image href={`/brain-trust/faces/${animals === 'cartoon' ? 'cartoon/' : ''}${id}.webp`} width="512" height="512" />
  </svg>
);

// A player's animal on their color, beside their name. The name says who it is, so the picture has no text of its own.
export const Avatar = ({ player, animals, className }: AvatarProps) =>
  player?.avatar ? (
    <AnimalBadge
      id={player.avatar}
      fill={BRAIN_TRUST_AVATAR_COLORS.find(c => c.id === avatarColorId(player))?.value}
      animals={animals}
      className={className}
    />
  ) : null;
