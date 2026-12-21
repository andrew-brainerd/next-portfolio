export const BATTLESHIT_3D_STATS_KEY = 'battleshit-3d:stats';

// World units: one board cell is 1×1 and the water surface is y = 0, centered on the origin.
// Camera looks down at a fixed angle (spec docs/specs/battleshit-3d.md D-7).
export const CAMERA_FOV = 35;
export const CAMERA_ELEVATION_DEG = 62;
// The board and the waterline, cropping most of the rim, so cells stay large on a phone
export const CAMERA_FIT = { halfWidth: 4.9, halfDepth: 4.6 };
export const CAMERA_DRIFT = 0.12;

// The bowl is a lathe stretched front to back into a toilet-bowl oval, just big enough for the board's corners.
export const BOWL_DEPTH_SCALE = 1.4;
export const WATER_RADIUS = 5.15;
// (radius, height) from below the waterline up over the rim and down the outside
export const BOWL_PROFILE: [number, number][] = [
  [5.0, -0.3],
  [5.3, 0.5],
  [5.8, 1.3],
  [6.3, 1.9],
  [6.9, 2.2],
  [7.5, 2.1],
  [7.8, 1.4],
  [7.6, -1.5]
];

export const MAX_RIPPLES = 8;
export const RIPPLE_SECONDS = 1.6;
export const PLUNGER_DROP_SECONDS = 0.35;

// Fixed scene colors: the bathroom keeps its own look in light and dark mode (spec R-7).
export const SCENE_COLORS = {
  wall: '#a9cfd8',
  grout: '#86b2bd',
  porcelain: '#ece8df',
  waterDeep: '#2f86b8',
  waterLight: '#59b4dc',
  foam: '#e8f6fb',
  highlight: '#ffd75e',
  ship: '#7a4a24',
  plungerCup: '#c8312b',
  plungerHandle: '#a9713c',
  outline: '#1e1410'
};
