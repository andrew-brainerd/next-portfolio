'use client';

import { useState } from 'react';

interface AmazonThumbnailProps {
  src: string | null;
}

// Decorative: the item name is right beside it
export const AmazonThumbnail = ({ src }: AmazonThumbnailProps) => {
  const [loaded, setLoaded] = useState(false);

  const check = (image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth > 1) setLoaded(true);
  };

  return (
    <span
      aria-hidden="true"
      className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-raised text-subtle"
    >
      {!loaded && (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path d="M12 3 4 7v10l8 4 8-4V7zM4 7l8 4 8-4M12 11v10" strokeLinejoin="round" />
        </svg>
      )}
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={check}
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={event => check(event.currentTarget)}
          className={`absolute inset-0 h-full w-full object-contain p-1 ${loaded ? '' : 'invisible'}`}
        />
      )}
    </span>
  );
};
