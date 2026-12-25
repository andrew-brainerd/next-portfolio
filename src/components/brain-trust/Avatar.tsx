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

const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! + 0.05;
};

// A player's lobby pill in their animal's own color, with whichever text reads better on it.
export const furStyle = ({ avatar }: Look): React.CSSProperties | undefined => {
  const fur = BRAIN_TRUST_AVATARS.find(a => a.id === avatar)?.fur;
  if (!fur) return undefined;
  const dark = light(fur) / light('#070d22') >= light('#fff6e3') / light(fur);
  return { backgroundColor: fur, color: `var(--color-bt-${dark ? 'night' : 'cream'})` };
};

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
