'use client';

import { useCallback, useRef, useState } from 'react';

import { clearWhiteBackground } from '@/utils/whiteBackground';

interface AmazonThumbnailProps {
  src: string | null;
}

const PHOTO_CLASS = 'absolute inset-0 h-full w-full object-contain p-1';

/** Draws the photo without its white background; false when it should be shown as it is */
const drawCutout = (image: HTMLImageElement, canvas: HTMLCanvasElement): boolean => {
  const { naturalWidth: width, naturalHeight: height } = image;
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return false;
  context.drawImage(image, 0, 0);
  const picture = context.getImageData(0, 0, width, height);
  if (!clearWhiteBackground(picture.data, width, height)) return false;
  context.putImageData(picture, 0, 0);
  return true;
};

// Decorative: the item name is right beside it
export const AmazonThumbnail = ({ src }: AmazonThumbnailProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [shown, setShown] = useState<'none' | 'photo' | 'cutout'>('none');

  const check = useCallback((image: HTMLImageElement | null) => {
    if (!image?.complete || image.naturalWidth <= 1 || !canvasRef.current) return;
    setShown(drawCutout(image, canvasRef.current) ? 'cutout' : 'photo');
  }, []);

  return (
    <span
      aria-hidden="true"
      className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-raised text-subtle"
    >
      {shown === 'none' && (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path d="M12 3 4 7v10l8 4 8-4V7zM4 7l8 4 8-4M12 11v10" strokeLinejoin="round" />
        </svg>
      )}
      {src && (
        <>
          {/* Before the img: its ref callback draws here when the photo is already cached */}
          <canvas ref={canvasRef} className={`${PHOTO_CLASS} ${shown === 'cutout' ? '' : 'invisible'}`} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={check}
            src={src}
            alt=""
            crossOrigin="anonymous"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={event => check(event.currentTarget)}
            className={`${PHOTO_CLASS} ${shown === 'photo' ? '' : 'invisible'}`}
          />
        </>
      )}
    </span>
  );
};
