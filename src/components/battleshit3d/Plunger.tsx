'use client';

import { Outlines } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';

import { toonGradient } from '@/components/battleshit3d/toonGradient';
import { PLUNGER_DROP_SECONDS, SCENE_COLORS } from '@/constants/battleshit3d';
import { cellCenter } from '@/utils/battleshit3d';

interface PlungerProps {
  cell: number;
  reducedMotion: boolean;
}

const DROP_HEIGHT = 8;

// Placeholder until the Meshy plunger is picked (phase 3B).
export const Plunger = ({ cell, reducedMotion }: PlungerProps) => {
  const ref = useRef<Group>(null);
  const landedAt = useRef<number | null>(null);
  const [x, z] = cellCenter(cell);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    landedAt.current ??= clock.elapsedTime + PLUNGER_DROP_SECONDS;
    const left = reducedMotion ? 0 : Math.max(0, landedAt.current - clock.elapsedTime) / PLUNGER_DROP_SECONDS;
    ref.current.position.y = left * left * DROP_HEIGHT;
  });

  return (
    <group position={[x, reducedMotion ? 0 : DROP_HEIGHT, z]} ref={ref}>
      <mesh>
        <sphereGeometry args={[0.34, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshToonMaterial color={SCENE_COLORS.plungerCup} gradientMap={toonGradient} />
        <Outlines thickness={0.035} color={SCENE_COLORS.outline} />
      </mesh>
      <mesh position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.9, 10]} />
        <meshToonMaterial color={SCENE_COLORS.plungerHandle} gradientMap={toonGradient} />
        <Outlines thickness={0.03} color={SCENE_COLORS.outline} />
      </mesh>
    </group>
  );
};
