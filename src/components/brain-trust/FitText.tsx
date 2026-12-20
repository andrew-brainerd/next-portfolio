'use client';

import { useLayoutEffect, useRef } from 'react';

interface FitTextProps {
  // Refits when this changes; resizes refit on their own.
  fitKey: string;
  minScale?: number;
  className?: string;
  innerClassName?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

const STEPS = 7;

// CSS zoom shrinks the type and reflows the text into the freed width, unlike transform: scale.
const fit = (outer: HTMLElement, inner: HTMLElement, minScale: number) => {
  const fits = () => {
    const box = outer.getBoundingClientRect();
    const content = inner.getBoundingClientRect();
    return content.height <= box.height + 0.5 && content.width <= box.width + 0.5;
  };
  inner.style.zoom = '1';
  if (fits()) return;
  let lo = minScale;
  let hi = 1;
  for (let i = 0; i < STEPS; i += 1) {
    const mid = (lo + hi) / 2;
    inner.style.zoom = String(mid);
    if (fits()) lo = mid;
    else hi = mid;
  }
  inner.style.zoom = String(lo);
};

// Shrinks its content until it fits the box, down to minScale; overflow past that is clipped.
export const FitText = ({ fitKey, minScale = 0.5, className = '', innerClassName = '', style, children }: FitTextProps) => {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    fit(outer, inner, minScale);
    const refit = () => fit(outer, inner, minScale);
    const observer = new ResizeObserver(refit);
    observer.observe(outer);
    // A web font arriving after the first fit changes the text's size without resizing the box.
    void document.fonts.ready.then(refit);
    document.fonts.addEventListener('loadingdone', refit);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', refit);
    };
  }, [fitKey, minScale]);

  return (
    <div ref={outerRef} style={style} className={`overflow-hidden ${className}`}>
      <div ref={innerRef} className={`break-words ${innerClassName}`}>
        {children}
      </div>
    </div>
  );
};
