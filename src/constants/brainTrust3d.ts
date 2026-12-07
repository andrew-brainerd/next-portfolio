import type {
  BrainTrustHost,
  BrainTrustHostEyes,
  BrainTrustHostFace,
  BrainTrustHostFraming,
  BrainTrustHostMouth,
  BrainTrustHostPose
} from '@/types/brainTrust';

// 3D host (spec D-14, D-15, TJ-04). Look values match brain-trust-art/3d/anime_look.js.
export const BRAIN_TRUST_3D_HOSTS: Partial<Record<BrainTrustHost, { model: string; stage: string; podium: string }>> = {
  m: { model: '/brain-trust/3d/host-m.glb', stage: '/brain-trust/3d/stage-m.webp', podium: '/brain-trust/3d/podium-m.webp' }
};

// Device opt-in: `?host3d=1` turns it on for this TV, `?host3d=0` back off.
export const BRAIN_TRUST_HOST_3D_STORAGE_KEY = 'brainTrustHost3d';

export const BRAIN_TRUST_HOST_FRAMING: BrainTrustHostFraming = {
  stageWidthPx: 1280,
  stageHeightPx: 720,
  hostCentrePx: 330,
  headTopPx: 40,
  podiumTopPx: 477,
  headTopM: 1.72,
  podiumTopM: 1.05,
  fovDeg: 20
};
// The model is scaled to this height; headTopM is lower because the idle pose stands below full height.
export const BRAIN_TRUST_HOST_HEIGHT_M = 1.8;
// Turned a little toward the board, as the painted host is.
export const BRAIN_TRUST_HOST_TURN_RAD = 0.3;

export const BRAIN_TRUST_TOON = {
  bands: [90, 175, 255],
  outline: { thickness: 0.0045, color: [0.04, 0.05, 0.1] as [number, number, number] },
  hemisphere: { sky: 0xdfe8ff, ground: 0x1a2140, intensity: 1.1 },
  key: { color: 0xfff3dc, intensity: 2.6, position: [2.5, 4, 3] as [number, number, number] },
  maxPixelRatio: 2,
  crossfadeS: 0.25
};

export const BRAIN_TRUST_HOST_CLIPS = {
  idle: 'Idle',
  talk: ['Talk_with_Hands_Open', 'Talk_with_Right_Hand_Open'],
  cheer: 'Cheer_with_Both_Hands',
  wince: 'Shrug'
} as const;
export const BRAIN_TRUST_LOOPING_CLIPS = ['Idle', 'Idle_02'];

export const BRAIN_TRUST_FACE_SHEET = { cols: 4, rows: 4, baseMouthCell: 0, baseEyeCell: 8 };
export const BRAIN_TRUST_FACE_MESHES = { mouth: 'FaceMouth', eyes: ['FaceEyeR', 'FaceEyeL'] };
export const BRAIN_TRUST_MOUTH_CELLS: Record<BrainTrustHostMouth, number> = {
  rest: 0,
  A: 1,
  E: 2,
  O: 3,
  U: 4,
  grin: 5,
  frown: 6,
  smile: 7
};
export const BRAIN_TRUST_EYE_CELLS: Record<BrainTrustHostEyes, number> = { open: 8, closed: 9, happy: 10, wince: 11 };
export const BRAIN_TRUST_NEUTRAL_FACE: BrainTrustHostFace = { mouth: 'rest', eyes: 'open' };
// Expression held for the whole pose; idle leaves the face to blinks and talking.
export const BRAIN_TRUST_POSE_FACES: Record<BrainTrustHostPose, BrainTrustHostFace | null> = {
  idle: null,
  cheer: { mouth: 'grin', eyes: 'happy' },
  wince: { mouth: 'frown', eyes: 'wince' }
};
// Readings have no timing data yet (TJ-05), so the mouth flaps through open shapes.
export const BRAIN_TRUST_TALK_MOUTHS: BrainTrustHostMouth[] = ['A', 'E', 'O', 'U', 'rest', 'A', 'E'];
export const BRAIN_TRUST_TALK_STEP_S: [number, number] = [0.08, 0.14];
export const BRAIN_TRUST_BLINK = { minS: 2, maxS: 8, holdS: 0.12 };
