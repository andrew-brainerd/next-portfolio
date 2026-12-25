import type { BrainTrustAnimals } from '@/types/brainTrust';

interface AvatarProps {
  id?: string;
  // The game's drawing style; games made before the setting have none and use the stickers.
  animals: BrainTrustAnimals | undefined;
  className: string;
}

// A player's animal, beside their name. The name says who it is, so the picture has no text of its own.
export const Avatar = ({ id, animals, className }: AvatarProps) =>
  id ? (
    // eslint-disable-next-line @next/next/no-img-element -- small static badge
    <img src={`/brain-trust/avatars/${animals === 'cartoon' ? 'cartoon/' : ''}${id}.webp`} alt="" className={`aspect-square shrink-0 ${className}`} />
  ) : null;
