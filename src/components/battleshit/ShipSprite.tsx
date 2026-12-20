/* eslint-disable @next/next/no-img-element -- pixel art must not be resampled by the image optimizer */
import { BATTLESHIT_ART } from '@/constants/battleshit';
import type { BattleshitShipDef } from '@/types/battleshit';

interface ShipSpriteProps {
  ship: BattleshitShipDef;
}

// Drawn facing right and filling its box, which should be `size` cells wide and one cell tall.
export const ShipSprite = ({ ship }: ShipSpriteProps) => (
  <img
    src={BATTLESHIT_ART.ships[ship.id]}
    alt=""
    draggable={false}
    className="h-full w-full [image-rendering:pixelated]"
  />
);
