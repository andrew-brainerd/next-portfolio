'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

import { Modal } from '@/components/peapod/Modal';

interface PropertyGalleryProps {
  photos: string[];
  address: string;
}

// A swipe shorter than this is a tap
const SWIPE_MIN_PX = 40;

const OVERLAY_BUTTON =
  'absolute z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-fg shadow transition-opacity hover:bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-focus';

interface IconProps {
  d: string;
}

const Icon = ({ d }: IconProps) => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
);

const PREV = 'M15 18l-6-6 6-6';
const NEXT = 'M9 6l6 6-6 6';
const EXPAND = 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5';
const CLOSE = 'M6 6l12 12M18 6L6 18';

interface ArrowsProps {
  onStep: (step: number) => void;
  // On the page the arrows show on hover; full screen they always show
  hoverOnly?: boolean;
}

const Arrows = ({ onStep, hoverOnly = false }: ArrowsProps) => {
  const hover = hoverOnly ? 'md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100' : '';
  return (
    <>
      <button
        type="button"
        onClick={() => onStep(-1)}
        aria-label="Previous photo"
        className={`${OVERLAY_BUTTON} ${hover} left-3 top-1/2 -translate-y-1/2`}
      >
        <Icon d={PREV} />
      </button>
      <button
        type="button"
        onClick={() => onStep(1)}
        aria-label="Next photo"
        className={`${OVERLAY_BUTTON} ${hover} right-3 top-1/2 -translate-y-1/2`}
      >
        <Icon d={NEXT} />
      </button>
    </>
  );
};

export const PropertyGallery = ({ photos, address }: PropertyGalleryProps) => {
  const [index, setIndex] = useState(0);
  const [fullScreen, setFullScreen] = useState(false);
  const touchStart = useRef<number | null>(null);
  const many = photos.length > 1;

  const step = (by: number) => setIndex(current => (current + by + photos.length) % photos.length);

  useEffect(() => {
    const count = photos.length;
    if (!fullScreen || count < 2) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const by = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
      if (by) setIndex(current => (current + by + count) % count);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [fullScreen, photos.length]);

  // F opens full screen and closes it again, unless someone is typing or using a shortcut like Cmd-F
  useEffect(() => {
    if (photos.length === 0) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'f' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      event.preventDefault();
      setFullScreen(open => !open);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [photos.length]);

  const swipe = {
    onTouchStart: (event: React.TouchEvent) => {
      touchStart.current = event.touches[0].clientX;
    },
    onTouchEnd: (event: React.TouchEvent) => {
      if (touchStart.current === null || !many) return;
      const moved = event.changedTouches[0].clientX - touchStart.current;
      touchStart.current = null;
      if (Math.abs(moved) >= SWIPE_MIN_PX) step(moved < 0 ? 1 : -1);
    }
  };

  if (photos.length === 0) {
    return (
      <div className="flex aspect-[3/2] items-center justify-center rounded-xl border border-line bg-surface-raised text-muted">
        No photos
      </div>
    );
  }

  return (
    <div>
      <div
        className="group relative aspect-[3/2] overflow-hidden rounded-xl bg-surface-raised lg:aspect-[2/1]"
        onKeyDown={event => {
          if (event.key === 'ArrowLeft' && many) step(-1);
          if (event.key === 'ArrowRight' && many) step(1);
        }}
        {...swipe}
      >
        <button
          type="button"
          onClick={() => setFullScreen(true)}
          aria-label={`Show ${address} photo ${index + 1} full screen`}
          className="absolute inset-0 cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset"
        >
          <Image
            src={photos[index]}
            alt={`${address} photo ${index + 1}`}
            fill
            loading="eager"
            sizes="(min-width: 1280px) 1232px, 100vw"
            className="object-contain"
          />
        </button>
        {many && <Arrows onStep={step} hoverOnly />}
        <button
          type="button"
          onClick={() => setFullScreen(true)}
          aria-label="Full screen"
          title="Full screen (F)"
          className={`${OVERLAY_BUTTON} right-3 top-3`}
        >
          <Icon d={EXPAND} />
        </button>
        <span className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-fg">
          {index + 1} / {photos.length}
        </span>
      </div>
      {many && (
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

      <Modal isOpen={fullScreen} onClose={() => setFullScreen(false)}>
        <div role="dialog" aria-modal="true" aria-label={`${address} photos`} className="relative h-[92dvh] w-full max-w-[1800px]" {...swipe}>
          <Image
            src={photos[index]}
            alt={`${address} photo ${index + 1}`}
            fill
            sizes="100vw"
            className="object-contain"
          />
          {many && <Arrows onStep={step} />}
          <button
            type="button"
            onClick={() => setFullScreen(false)}
            aria-label="Close full screen"
            autoFocus
            className={`${OVERLAY_BUTTON} right-3 top-3`}
          >
            <Icon d={CLOSE} />
          </button>
          <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-surface px-3 py-1 text-sm font-medium text-fg">
            {index + 1} / {photos.length}
          </span>
        </div>
      </Modal>
    </div>
  );
};
