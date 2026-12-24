import clsx from 'clsx';
import styles from '@/components/addons/TextureBar.module.css';
import { TEXTURE_PATH } from '@/constants/trueTextures';
import type { BarTexture } from '@/types/textures';

interface TextureBarProps {
  texture: BarTexture;
  /** Color multiplied over the art. */
  tint?: string;
  className?: string;
}

const TWINKLE_SECONDS = 2.4;

export const TextureBar = ({ texture, tint, className = 'h-10' }: TextureBarProps) => {
  const art = { backgroundImage: `url(${TEXTURE_PATH}/${texture.file}.webp)` };

  return (
    <div
      className={clsx('relative isolate overflow-hidden rounded border border-line bg-surface', className)}
      aria-hidden="true"
    >
      <div
        className={clsx(styles.track, texture.flowSeconds && styles.flow)}
        style={texture.flowSeconds ? { animationDuration: `${texture.flowSeconds}s` } : undefined}
      >
        <div className={styles.tile} style={art} />
        <div className={styles.tile} style={art} />
      </div>
      {tint && <div className={styles.tint} style={{ backgroundColor: tint }} />}
      {texture.stars?.map((star, i) => (
        <span
          key={i}
          className={styles.star}
          style={{
            left: `${star.x * 100}%`,
            top: `${star.y * 100}%`,
            backgroundImage: `url(${TEXTURE_PATH}/sparkle.webp)`,
            animationDelay: `${(-(((i + 1) * 0.618) % 1) * TWINKLE_SECONDS).toFixed(2)}s`
          }}
        />
      ))}
    </div>
  );
};
