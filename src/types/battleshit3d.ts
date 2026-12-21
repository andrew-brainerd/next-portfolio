// A splash ring on the water, in world units, started at `start` seconds on the scene clock
export interface BattleshitRipple {
  x: number;
  z: number;
  start: number;
}

export interface BattleshitFitTarget {
  // Vertical field of view in degrees
  fov: number;
  aspect: number;
  halfWidth: number;
  halfHeight: number;
}
