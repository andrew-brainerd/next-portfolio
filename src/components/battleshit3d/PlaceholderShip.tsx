'use client';

import { Outlines, RoundedBox } from '@react-three/drei';

import { toonGradient } from '@/components/battleshit3d/toonGradient';
import { SCENE_COLORS } from '@/constants/battleshit3d';
import type { BattleshitShip } from '@/types/battleshit';
import { shipPlacement } from '@/utils/battleshit3d';

interface PlaceholderShipProps {
  ship: BattleshitShip;
  sunk: boolean;
}

// Stands in for the Meshy ship models until they are picked (phase 3B).
export const PlaceholderShip = ({ ship, sunk }: PlaceholderShipProps) => {
  const { x, z, vertical } = shipPlacement(ship);
  return (
    <RoundedBox
      args={[ship.size * 0.92, 0.45, 0.72]}
      radius={0.18}
      position={[x, 0.12, z]}
      rotation={[0, vertical ? Math.PI / 2 : 0, 0]}
    >
      <meshToonMaterial
        color={SCENE_COLORS.ship}
        gradientMap={toonGradient}
        transparent={!sunk}
        opacity={sunk ? 1 : 0.45}
      />
      {sunk && <Outlines thickness={0.04} color={SCENE_COLORS.outline} />}
    </RoundedBox>
  );
};
