'use client';

import { useEffect, useRef } from 'react';

import type { Precipitation } from '@/utils/weather';

interface WeatherEffectsProps {
  kind: Exclude<Precipitation, null>;
  intensity: 1 | 2 | 3;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
}

// Pixels of viewport area per particle at intensity 1
const AREA_PER_PARTICLE = { rain: 9000, snow: 12000 };
const MAX_PARTICLES = 400;

const readColor = () =>
  getComputedStyle(document.documentElement).getPropertyValue('--color-muted').trim() || 'currentColor';

const spawn = (kind: WeatherEffectsProps['kind'], width: number, height: number, anywhere: boolean): Particle => ({
  x: Math.random() * width * 1.2 - width * 0.1,
  y: anywhere ? Math.random() * height : -20,
  size: kind === 'rain' ? 10 + Math.random() * 12 : 1 + Math.random() * 2.5,
  speed: kind === 'rain' ? 700 + Math.random() * 400 : 30 + Math.random() * 50,
  phase: Math.random() * Math.PI * 2
});

// Full-viewport rain or snow drawn on a canvas. Never captures pointer events; skipped for reduced motion.
export const WeatherEffects = ({ kind, intensity }: WeatherEffectsProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let color = readColor();
    let frame = 0;
    let last = performance.now();

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(MAX_PARTICLES, Math.round(((width * height) / AREA_PER_PARTICLE[kind]) * intensity));
      particles = Array.from({ length: count }, () => spawn(kind, width, height, true));
    };

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;

      if (kind === 'rain') {
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (const p of particles) {
          p.y += p.speed * dt;
          p.x += p.speed * 0.12 * dt;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.size * 0.12, p.y - p.size);
        }
        ctx.stroke();
      } else {
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        for (const p of particles) {
          p.phase += dt;
          p.y += p.speed * dt;
          p.x += Math.sin(p.phase) * 15 * dt;
          ctx.moveTo(p.x + p.size, p.y);
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      particles = particles.map(p => (p.y - p.size > height ? spawn(kind, width, height, false) : p));
      frame = requestAnimationFrame(draw);
    };

    // The particle color follows light/dark mode
    const observer = new MutationObserver(() => {
      color = readColor();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-color-mode'] });

    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      observer.disconnect();
    };
  }, [kind, intensity]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-10 h-full w-full" />;
};
