import { BOARD_SIZE } from '@/constants/battleshit';
import type { BattleshitGame, BattleshitShip } from '@/types/battleshit';
import type { BattleshitFitTarget } from '@/types/battleshit3d';

const HALF_BOARD = BOARD_SIZE / 2;

/** The center of a board cell on the water: x runs along columns, z along rows (row 1 at the back). */
export const cellCenter = (cell: number): [number, number] => [
  (cell % BOARD_SIZE) - HALF_BOARD + 0.5,
  Math.floor(cell / BOARD_SIZE) - HALF_BOARD + 0.5
];

/** The cell under a point on the water, or null off the board. */
export const cellAt = (x: number, z: number): number | null => {
  const col = Math.floor(x + HALF_BOARD);
  const row = Math.floor(z + HALF_BOARD);
  if (col < 0 || row < 0 || col >= BOARD_SIZE || row >= BOARD_SIZE) return null;
  return row * BOARD_SIZE + col;
};

/** Where a ship's model sits: the middle of its cells, and whether it runs front to back. */
export const shipPlacement = (ship: BattleshitShip): { x: number; z: number; vertical: boolean } => {
  const [x1, z1] = cellCenter(ship.cells[0]);
  const [x2, z2] = cellCenter(ship.cells[ship.cells.length - 1]);
  return { x: (x1 + x2) / 2, z: (z1 + z2) / 2, vertical: ship.vertical };
};

/** The camera distance that fits a box of the given half sizes into the view, for any canvas shape. */
export const fitDistance = ({ fov, aspect, halfWidth, halfHeight }: BattleshitFitTarget): number => {
  const tanHalf = Math.tan((fov * Math.PI) / 360);
  return Math.max(halfHeight / tanHalf, halfWidth / (tanHalf * aspect));
};

/** The camera position for a view down at `elevationDeg` toward the origin from the front. */
export const cameraPosition = (distance: number, elevationDeg: number): [number, number, number] => {
  const angle = (elevationDeg * Math.PI) / 180;
  return [0, distance * Math.sin(angle), distance * Math.cos(angle)];
};

// Per-cell state for the water shader: 0 open, 1 miss, 2 hit.
export const cellStates = (game: BattleshitGame): Uint8Array =>
  Uint8Array.from(game.shots, shot => (shot === 'miss' ? 1 : shot === 'hit' ? 2 : 0));
