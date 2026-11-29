'use client';

import { useRef, useState, type MouseEvent } from 'react';

const steamAsset = (appId: number, file: string) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/${file}`;

const CHAINS = {
  cover: ['library_600x900_2x.jpg', 'library_600x900.jpg'],
  header: ['header.jpg', 'capsule_616x353.jpg']
};

const MAX_TILT_DEG = 6;

interface GameCoverProps {
  appId: number;
  name: string;
  variant?: keyof typeof CHAINS;
  // Hashed store art URLs, tried before the fixed CDN paths
  storeCover?: string;
  storeHeader?: string;
  // Big Replay-style numeral in the corner
  rank?: number;
  // Text kept readable over the art by a bottom gradient
  caption?: { title?: string; meta?: string };
  completed?: boolean;
  // Small pill in the top-left corner, e.g. "Not owned"
  badge?: string;
  tilt?: boolean;
  className?: string;
}

// Steam art with a fallback chain (portrait → store header → first letter), skeleton until loaded, optional tilt.
export const GameCover = ({
  appId,
  name,
  variant = 'cover',
  storeCover,
  storeHeader,
  rank,
  caption,
  completed,
  badge,
  tilt = false,
  className = ''
}: GameCoverProps) => {
  const store = variant === 'cover' ? storeCover : storeHeader;
  const chain = [...(store ? [store] : []), ...CHAINS[variant].map(file => steamAsset(appId, file))];
  const fallbackHeader = storeHeader ?? steamAsset(appId, 'header.jpg');
  const [step, setStep] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);

  // Portrait art ran out: show the landscape header inside the portrait frame before giving up
  const headerInCover = variant === 'cover' && step === chain.length;
  const exhausted = variant === 'cover' ? step > chain.length : step >= chain.length;
  const src = headerInCover ? fallbackHeader : exhausted ? null : chain[step];

  const fail = () => {
    setLoaded(false);
    setStep(prev => prev + 1);
  };

  // A server-rendered image can fail before hydration attaches onError
  const checkImage = (img: HTMLImageElement | null) => {
    if (!img?.complete) return;
    if (img.naturalWidth === 0) fail();
    else setLoaded(true);
  };

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!tilt || !el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(800px) rotateX(${-y * MAX_TILT_DEG * 2}deg) rotateY(${x * MAX_TILT_DEG * 2}deg) scale(1.04)`;
  };

  const handleLeave = () => {
    if (frameRef.current) frameRef.current.style.transform = '';
  };

  return (
    <div
      ref={frameRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative overflow-hidden rounded-lg bg-surface-raised shadow-lg shadow-black/30 ring-1 ring-line transition-transform duration-200 ${
        tilt ? 'hover:transition-none' : ''
      } ${variant === 'cover' ? 'aspect-[2/3]' : 'aspect-[460/215]'} ${className}`}
    >
      {!loaded && !exhausted && (
        <div aria-hidden="true" className="absolute inset-0 animate-pulse bg-gradient-to-b from-surface-raised to-surface" />
      )}

      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          ref={checkImage}
          src={src}
          alt={name}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={fail}
          className={`absolute transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'} ${
            headerInCover ? 'inset-x-0 top-1/2 w-full -translate-y-1/2' : 'inset-0 h-full w-full object-cover'
          }`}
        />
      )}

      {exhausted && (
        <div
          role="img"
          aria-label={name}
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-accent to-accent-soft p-3 text-center"
        >
          <span className="font-oswald text-5xl text-on-accent">{name.charAt(0)}</span>
          {variant === 'cover' && !caption && (
            <span className="line-clamp-3 font-oswald text-sm leading-tight text-on-accent">{name}</span>
          )}
        </div>
      )}

      {(caption || rank !== undefined) && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pb-3 pt-12 text-white">
          {rank !== undefined && (
            <span className="block font-oswald text-5xl font-bold leading-none drop-shadow-lg sm:text-6xl">{rank}</span>
          )}
          {caption?.title && (
            <span className="mt-1 line-clamp-2 font-oswald text-base leading-tight sm:text-lg">{caption.title}</span>
          )}
          {caption?.meta && <span className="mt-0.5 block text-xs text-white/75">{caption.meta}</span>}
        </div>
      )}

      {badge && (
        <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white shadow">
          {badge}
        </span>
      )}

      {completed && (
        <span
          title="Completed"
          className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-success text-xs font-bold text-white shadow"
        >
          ✓<span className="sr-only">Completed</span>
        </span>
      )}
    </div>
  );
};
