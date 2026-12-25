interface AvatarProps {
  id?: string;
  className: string;
}

// A player's animal, beside their name. The name says who it is, so the picture has no text of its own.
export const Avatar = ({ id, className }: AvatarProps) =>
  id ? (
    // eslint-disable-next-line @next/next/no-img-element -- small static badge
    <img src={`/brain-trust/avatars/${id}.webp`} alt="" className={`aspect-square shrink-0 ${className}`} />
  ) : null;
