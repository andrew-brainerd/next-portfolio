'use client';

import { useState } from 'react';

import { TvHost3d } from '@/components/brain-trust/TvHost3d';
import { BRAIN_TRUST_HOST_FRAMES, brainTrustHostArt } from '@/constants/brainTrust';
import { BRAIN_TRUST_3D_HOSTS } from '@/constants/brainTrust3d';
import { useBrainTrustHost3d } from '@/hooks/useBrainTrustHost3d';
import { useBrainTrustHostFrame } from '@/hooks/useBrainTrustHostFrame';
import type { BrainTrustStageLayout } from '@/utils/brainTrustFormats';
import type { BrainTrustHost, BrainTrustHostPose } from '@/types/brainTrust';

// Regions are percentages of the 1280×720 host art, so overlays land on its screen.
export interface StageRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export const STAGE = {
  topBar: { left: 41.4, top: 2.2, width: 52, height: 6.2 },
  boardPanel: { left: 41.4, top: 10.4, width: 52, height: 27.8 },
  board: { left: 45, top: 12.6, width: 44.8, height: 23.6 },
  slots: [
    { left: 41.4, top: 39.9, width: 24.1, height: 7.3 },
    { left: 66.4, top: 39.9, width: 26.6, height: 7.3 },
    { left: 41.4, top: 47.9, width: 24.1, height: 7.3 },
    { left: 66.4, top: 47.9, width: 26.6, height: 7.3 }
  ],
  // Pick all: 4 columns by 2 rows in the same band as the choice slots.
  grid: Array.from({ length: 8 }, (_, i) => ({
    left: 41.4 + (i % 4) * 13.05,
    top: i < 4 ? 39.9 : 47.9,
    width: 12.45,
    height: 7.3
  })),
  // Type-in and closest number: one panel across the slot band.
  open: { left: 41.4, top: 39.9, width: 51.6, height: 15.3 },
  strip: { left: 41.4, top: 57.5, width: 51.6, height: 20 },
  panel: { left: 40, top: 9, width: 54, height: 69 },
  caption: { left: 3, top: 81, width: 94, height: 15 }
} satisfies Record<string, StageRect | StageRect[]>;

export const rectStyle = (rect: StageRect): React.CSSProperties => ({
  position: 'absolute',
  left: `${rect.left}%`,
  top: `${rect.top}%`,
  width: `${rect.width}%`,
  height: `${rect.height}%`
});

export const PANEL_EDGE = 'border-[0.18cqw] border-bt-line/80 shadow-[0_0_1.2cqw_rgb(243_220_174/0.35)]';

interface TvStageProps {
  host: BrainTrustHost;
  pose?: BrainTrustHostPose;
  speaking?: boolean;
  layout?: BrainTrustStageLayout;
  children: React.ReactNode;
}

const PANELS: Record<BrainTrustStageLayout, StageRect[]> = { choices: STAGE.slots, grid: STAGE.grid, open: [STAGE.open] };

export const TvStage = ({ host, pose = 'idle', speaking = false, layout = 'choices', children }: TvStageProps) => {
  const frame = useBrainTrustHostFrame(pose, speaking);
  const host3dOn = useBrainTrustHost3d();
  const [status3d, setStatus3d] = useState<Record<string, 'ready' | 'failed'>>({});
  const art3d = host3dOn ? BRAIN_TRUST_3D_HOSTS[host] : undefined;
  const use3d = art3d && status3d[art3d.model] !== 'failed';
  const show3d = Boolean(use3d && status3d[art3d.model] === 'ready');
  return (
    <div className="flex min-h-dvh items-center justify-center bg-bt-night">
      <div className="@container relative aspect-video w-[min(100vw,calc(100dvh*16/9))] overflow-hidden font-oswald text-bt-cream">
        {/* Every frame stays mounted and decoded so swapping one in never flashes. */}
        {BRAIN_TRUST_HOST_FRAMES.map(name => (
          // eslint-disable-next-line @next/next/no-img-element -- full-bleed stage art, sized by its container
          <img
            key={name}
            src={brainTrustHostArt(host, name)}
            alt=""
            className={`absolute inset-0 size-full select-none ${name === frame && !show3d ? '' : 'opacity-0'}`}
            draggable={false}
          />
        ))}
        {/* 3D host: the painted frames stay up until it has loaded, and come back if it fails. */}
        {use3d && art3d && (
          <div className={show3d ? '' : 'opacity-0'}>
            {/* eslint-disable-next-line @next/next/no-img-element -- full-bleed stage art, sized by its container */}
            <img src={art3d.stage} alt="" className="absolute inset-0 size-full select-none" draggable={false} />
            <TvHost3d
              model={art3d.model}
              pose={pose}
              speaking={speaking}
              onReady={() => setStatus3d(s => ({ ...s, [art3d.model]: 'ready' }))}
              onFail={() => setStatus3d(s => ({ ...s, [art3d.model]: 'failed' }))}
            />
            {/* eslint-disable-next-line @next/next/no-img-element -- podium layer drawn in front of the 3D host */}
            <img src={art3d.podium} alt="" className="absolute inset-0 size-full select-none" draggable={false} />
          </div>
        )}
        <div style={rectStyle(STAGE.boardPanel)} className={`rounded-[2cqw] bg-bt-night/45 ${PANEL_EDGE}`} />
        {PANELS[layout].map((slot, i) => (
          <div
            key={`${layout}-${i}`}
            style={rectStyle(slot)}
            className={`${layout === 'open' ? 'rounded-[2cqw]' : 'rounded-full'} bg-bt-night/45 ${PANEL_EDGE}`}
          />
        ))}
        {children}
      </div>
    </div>
  );
};
