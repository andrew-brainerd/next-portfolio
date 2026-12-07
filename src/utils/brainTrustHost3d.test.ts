import { describe, expect, it } from 'vitest';

import { BRAIN_TRUST_HOST_FRAMING } from '@/constants/brainTrust3d';
import {
  faceCellOffset,
  faceCells,
  hostCameraPlacement,
  hostFace,
  hostPoseClip,
  hostTalkClip,
  pickTalkMouth
} from '@/utils/brainTrustHost3d';

const projectRow = (yM: number) => {
  const f = BRAIN_TRUST_HOST_FRAMING;
  const cam = hostCameraPlacement(f);
  const halfHeightM = cam.distance * Math.tan((f.fovDeg * Math.PI) / 360);
  return f.stageHeightPx / 2 - ((yM - cam.position[1]) / halfHeightM) * (f.stageHeightPx / 2);
};

describe('hostCameraPlacement', () => {
  it('puts the head top and podium top on their pixel rows', () => {
    expect(projectRow(BRAIN_TRUST_HOST_FRAMING.headTopM)).toBeCloseTo(BRAIN_TRUST_HOST_FRAMING.headTopPx, 6);
    expect(projectRow(BRAIN_TRUST_HOST_FRAMING.podiumTopM)).toBeCloseTo(BRAIN_TRUST_HOST_FRAMING.podiumTopPx, 6);
  });

  it('shifts the camera right so the host lands left of centre', () => {
    const cam = hostCameraPlacement(BRAIN_TRUST_HOST_FRAMING);
    expect(cam.position[0]).toBeGreaterThan(0);
    expect(cam.target).toEqual([cam.position[0], cam.position[1], 0]);
  });
});

describe('faceCellOffset', () => {
  it('is zero for the built-in cell', () => {
    expect(faceCellOffset(8, 8, 4, 4)).toEqual([0, 0]);
  });

  it('moves across columns and down rows', () => {
    expect(faceCellOffset(5, 0, 4, 4)).toEqual([0.25, 0.25]);
    expect(faceCellOffset(11, 8, 4, 4)).toEqual([0.75, 0]);
  });
});

describe('hostFace', () => {
  it('holds the pose expression', () => {
    expect(hostFace('cheer', true, true, 'A')).toEqual({ mouth: 'grin', eyes: 'happy' });
    expect(hostFace('wince', false, false, 'rest')).toEqual({ mouth: 'frown', eyes: 'wince' });
  });

  it('talks and blinks when idle', () => {
    expect(hostFace('idle', true, false, 'O')).toEqual({ mouth: 'O', eyes: 'open' });
    expect(hostFace('idle', false, true, 'O')).toEqual({ mouth: 'rest', eyes: 'closed' });
  });

  it('maps faces to sheet cells', () => {
    expect(faceCells({ mouth: 'grin', eyes: 'happy' })).toEqual({ mouth: 5, eyes: 10 });
  });
});

describe('clips', () => {
  it('maps poses to clips', () => {
    expect(hostPoseClip('idle')).toBe('Idle');
    expect(hostPoseClip('cheer')).toBe('Cheer_with_Both_Hands');
    expect(hostPoseClip('wince')).toBe('Shrug');
  });

  it('alternates talking gestures', () => {
    expect(hostTalkClip(0)).not.toBe(hostTalkClip(1));
    expect(hostTalkClip(2)).toBe(hostTalkClip(0));
  });
});

describe('pickTalkMouth', () => {
  it('stays in range at the edges of the random range', () => {
    expect(pickTalkMouth(() => 0)).toBe('A');
    expect(pickTalkMouth(() => 0.999999)).toBe('E');
  });
});
