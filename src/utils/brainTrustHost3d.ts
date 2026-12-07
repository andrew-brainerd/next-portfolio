import {
  BRAIN_TRUST_EYE_CELLS,
  BRAIN_TRUST_HOST_CLIPS,
  BRAIN_TRUST_MOUTH_CELLS,
  BRAIN_TRUST_NEUTRAL_FACE,
  BRAIN_TRUST_POSE_FACES,
  BRAIN_TRUST_TALK_MOUTHS
} from '@/constants/brainTrust3d';
import type {
  BrainTrustCameraPlacement,
  BrainTrustHostFace,
  BrainTrustHostFraming,
  BrainTrustHostMouth,
  BrainTrustHostPose
} from '@/types/brainTrust';

// Perspective camera that draws the host at the painted host's size and place: head top and podium top land
// on their pixel rows, the host's centre on its column. The host stands at the origin facing +Z.
export const hostCameraPlacement = (f: BrainTrustHostFraming): BrainTrustCameraPlacement => {
  const pxPerM = (f.podiumTopPx - f.headTopPx) / (f.headTopM - f.podiumTopM);
  const visibleHeightM = f.stageHeightPx / pxPerM;
  const distance = visibleHeightM / (2 * Math.tan((f.fovDeg * Math.PI) / 360));
  const x = (f.stageWidthPx / 2 - f.hostCentrePx) / pxPerM;
  const y = f.headTopM - (f.stageHeightPx / 2 - f.headTopPx) / pxPerM;
  return { position: [x, y, distance], target: [x, y, 0], distance };
};

// Texture offset that moves a decal from its built-in cell to another cell of the face sheet. Rows count
// down from the top, as glTF UVs do.
export const faceCellOffset = (cell: number, baseCell: number, cols: number, rows: number): [number, number] => [
  ((cell % cols) - (baseCell % cols)) / cols,
  (Math.floor(cell / cols) - Math.floor(baseCell / cols)) / rows
];

export const hostFace = (
  pose: BrainTrustHostPose,
  speaking: boolean,
  blinking: boolean,
  talkMouth: BrainTrustHostMouth
): BrainTrustHostFace => {
  const held = BRAIN_TRUST_POSE_FACES[pose];
  if (held) return held;
  return {
    mouth: speaking ? talkMouth : BRAIN_TRUST_NEUTRAL_FACE.mouth,
    eyes: blinking ? 'closed' : BRAIN_TRUST_NEUTRAL_FACE.eyes
  };
};

export const faceCells = (face: BrainTrustHostFace) => ({
  mouth: BRAIN_TRUST_MOUTH_CELLS[face.mouth],
  eyes: BRAIN_TRUST_EYE_CELLS[face.eyes]
});

export const hostPoseClip = (pose: BrainTrustHostPose): string => BRAIN_TRUST_HOST_CLIPS[pose];

// Talking gestures alternate so two lines in a row don't repeat the same move.
export const hostTalkClip = (lineIndex: number): string =>
  BRAIN_TRUST_HOST_CLIPS.talk[lineIndex % BRAIN_TRUST_HOST_CLIPS.talk.length];

export const pickTalkMouth = (random: () => number = Math.random): BrainTrustHostMouth =>
  BRAIN_TRUST_TALK_MOUTHS[Math.min(BRAIN_TRUST_TALK_MOUTHS.length - 1, Math.floor(random() * BRAIN_TRUST_TALK_MOUTHS.length))];

export const between = (min: number, max: number, random: () => number = Math.random) => min + random() * (max - min);
