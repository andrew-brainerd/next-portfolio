'use client';

import { useState } from 'react';
import Image from 'next/image';

interface PropertyGalleryProps {
  photos: string[];
  address: string;
}

export const PropertyGallery = ({ photos, address }: PropertyGalleryProps) => {
  const [index, setIndex] = useState(0);

  if (photos.length === 0) {
    return (
      <div className="flex aspect-[3/2] items-center justify-center rounded-xl border border-line bg-surface-raised text-muted">
        No photos
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-surface-raised lg:aspect-[2/1]">
        <Image
          src={photos[index]}
          alt={`${address} photo ${index + 1}`}
          fill
          loading="eager"
          sizes="(min-width: 1280px) 1232px, 100vw"
          className="object-contain"
        />
        <span className="absolute right-3 bottom-3 rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-fg">
          {index + 1} / {photos.length}
        </span>
      </div>
      {photos.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto p-1">
          {photos.map((photo, i) => (
            <button
              key={photo}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === index}
              className={`relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                i === index ? 'ring-2 ring-focus' : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Image src={photo} alt="" fill loading="lazy" sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
