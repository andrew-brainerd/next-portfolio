'use client';

import { useEffect } from 'react';

import type { ExperiencePhoto } from '@/types/keiken';

interface PhotoViewerProps {
  photos: ExperiencePhoto[];
  index: number;
  title: string;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

const NAV_CLASS =
  'absolute top-1/2 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/50 text-2xl text-white hover:bg-black/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-white';

// Full-screen photo viewer: arrows or ←/→ to step through, Escape or the backdrop to close
export const PhotoViewer = ({ photos, index, title, onIndexChange, onClose }: PhotoViewerProps) => {
  const count = photos.length;
  const step = (delta: number) => onIndexChange((index + delta + count) % count);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight') onIndexChange((index + 1) % count);
      else if (e.key === 'ArrowLeft') onIndexChange((index - 1 + count) % count);
    };
    // Capture so Escape closes the viewer before the side panel underneath sees it
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [index, count, onClose, onIndexChange]);

  const photo = photos[index];
  if (!photo) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label={`${title} photos`} className="fixed inset-0 z-[60] bg-black/95">
      <button type="button" aria-label="Close photos" onClick={onClose} className="absolute inset-0 cursor-default" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.url}
        alt={`${title}, photo ${index + 1} of ${count}`}
        className="pointer-events-none absolute inset-0 m-auto max-h-[90dvh] max-w-[94vw] object-contain"
      />
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/50 text-xl text-white hover:bg-black/70"
      >
        ×
      </button>
      {count > 1 && (
        <>
          <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className={`${NAV_CLASS} left-4`}>
            ‹
          </button>
          <button type="button" aria-label="Next photo" onClick={() => step(1)} className={`${NAV_CLASS} right-4`}>
            ›
          </button>
          <p className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-3 py-1 text-sm text-white">
            {index + 1} / {count}
          </p>
        </>
      )}
    </div>
  );
};
