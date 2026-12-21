'use client';

import { Outlines } from '@react-three/drei';
import { useMemo } from 'react';
import { DoubleSide, LatheGeometry, Vector2 } from 'three';

import { toonGradient } from '@/components/battleshit3d/toonGradient';
import { BOWL_DEPTH_SCALE, BOWL_PROFILE, SCENE_COLORS } from '@/constants/battleshit3d';

export const Bowl = () => {
  const geometry = useMemo(
    () => new LatheGeometry(BOWL_PROFILE.map(([radius, height]) => new Vector2(radius, height)), 96),
    []
  );

  return (
    <group>
      <mesh geometry={geometry} scale={[1, 1, BOWL_DEPTH_SCALE]}>
        <meshToonMaterial color={SCENE_COLORS.porcelain} gradientMap={toonGradient} side={DoubleSide} />
        <Outlines thickness={0.05} color={SCENE_COLORS.outline} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshToonMaterial color={SCENE_COLORS.grout} gradientMap={toonGradient} />
      </mesh>
    </group>
  );
};
