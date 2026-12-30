'use client';

import clsx from 'clsx';
import dynamic from 'next/dynamic';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';

import { useWebgl2 } from '@/hooks/useWebgl2';

const HeadScene = dynamic(() => import('@/components/about/HeadScene').then(module => module.HeadScene), { ssr: false });

const SMILE_MS = 1800;

export const HeadPortrait = () => {
  const webgl = useWebgl2();
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [tapped, setTapped] = useState(0);
  const handleReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    if (!frame.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!tapped) return;
    const timer = setTimeout(() => setTapped(0), SMILE_MS);
    return () => clearTimeout(timer);
  }, [tapped]);

  return (
    <div
      ref={frame}
      role="img"
      aria-label="Animated 3D portrait of Andrew"
      onPointerEnter={event => setHovering(event.pointerType === 'mouse')}
      onPointerLeave={() => setHovering(false)}
      onPointerDown={() => setTapped(count => count + 1)}
      className={clsx(
        'mx-auto size-80 max-w-full transition-opacity duration-700 sm:size-112',
        'mask-[linear-gradient(to_bottom,black_78%,transparent),linear-gradient(to_right,transparent,black_14%,black_86%,transparent)] mask-intersect',
        ready ? 'opacity-100' : 'opacity-0'
      )}
    >
      {webgl && (
        <Suspense fallback={null}>
          <HeadScene visible={visible} smiling={hovering || tapped > 0} onReady={handleReady} />
        </Suspense>
      )}
    </div>
  );
};
