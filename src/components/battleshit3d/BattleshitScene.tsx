'use client';

import { PerformanceMonitor } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useState } from 'react';

import { Bowl } from '@/components/battleshit3d/Bowl';
import { BowlWater } from '@/components/battleshit3d/BowlWater';
import { PlaceholderShip } from '@/components/battleshit3d/PlaceholderShip';
import { Plunger } from '@/components/battleshit3d/Plunger';
import {
  CAMERA_DRIFT,
  CAMERA_ELEVATION_DEG,
  CAMERA_FIT,
  CAMERA_FOV,
  SCENE_COLORS
} from '@/constants/battleshit3d';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { BattleshitGame } from '@/types/battleshit';
import { isSunk } from '@/utils/battleshit';
import { cameraPosition, fitDistance } from '@/utils/battleshit3d';

interface BattleshitSceneProps {
  game: BattleshitGame;
  highlight: number | null;
  onHover: (cell: number | null) => void;
  onFire: (cell: number) => void;
}

interface CameraRigProps {
  reducedMotion: boolean;
}

const MAX_DPR = 2;

const CameraRig = ({ reducedMotion }: CameraRigProps) => {
  const { camera, size } = useThree();

  useFrame(({ clock }) => {
    const elevation = (CAMERA_ELEVATION_DEG * Math.PI) / 180;
    const distance = fitDistance({
      fov: CAMERA_FOV,
      aspect: size.width / size.height,
      halfWidth: CAMERA_FIT.halfWidth,
      halfHeight: CAMERA_FIT.halfDepth * Math.sin(elevation)
    });
    const [x, y, z] = cameraPosition(distance, CAMERA_ELEVATION_DEG);
    const drift = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.35) * CAMERA_DRIFT;
    camera.position.set(x + drift, y, z);
    camera.lookAt(0, 0, 0);
  });

  return null;
};

export const BattleshitScene = ({ game, highlight, onHover, onFire }: BattleshitSceneProps) => {
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, MAX_DPR));
  const reducedMotion = usePrefersReducedMotion();
  const isOver = game.phase === 'won' || game.phase === 'lost';
  const sunkCells = new Set(game.ships.filter(ship => isSunk(game, ship)).flatMap(ship => ship.cells));

  return (
    <Canvas flat dpr={dpr} camera={{ fov: CAMERA_FOV, near: 0.5, far: 120 }} aria-hidden>
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <color attach="background" args={[SCENE_COLORS.wall]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[-8, 9, -7]} intensity={2.4} />
      <CameraRig reducedMotion={reducedMotion} />
      <Bowl />
      <BowlWater game={game} highlight={highlight} onHover={onHover} onFire={onFire} />
      {game.ships
        .filter(ship => isOver || isSunk(game, ship))
        .map(ship => (
          <PlaceholderShip key={ship.id} ship={ship} sunk={isSunk(game, ship)} />
        ))}
      {game.shots.map((shot, cell) =>
        shot === 'hit' && !sunkCells.has(cell) ? <Plunger key={cell} cell={cell} reducedMotion={reducedMotion} /> : null
      )}
    </Canvas>
  );
};
