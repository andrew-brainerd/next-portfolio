import { describe, expect, it } from 'vitest';

import { easeFactor, gazeToward } from '@/utils/headGaze';

const center = { x: 400, y: 300 };

describe('gazeToward', () => {
  it('looks straight ahead when the pointer is on the head', () => {
    expect(gazeToward(center, center)).toEqual({ headYaw: 0, headPitch: 0, eyeYaw: 0, eyePitch: 0 });
  });

  it('turns toward the pointer', () => {
    const gaze = gazeToward({ x: 700, y: 600 }, center);
    expect(gaze.headYaw).toBeGreaterThan(0);
    expect(gaze.eyeYaw).toBeGreaterThan(0);
    expect(gaze.headPitch).toBeGreaterThan(0);
    expect(gazeToward({ x: 100, y: 0 }, center).headYaw).toBeCloseTo(-gaze.headYaw);
  });

  it('never turns past its limits', () => {
    const gaze = gazeToward({ x: 1e6, y: -1e6 }, center);
    expect(gaze.headYaw).toBeLessThanOrEqual(0.5);
    expect(gaze.headPitch).toBeGreaterThanOrEqual(-0.24);
  });
});

describe('easeFactor', () => {
  it('covers the same distance in one long frame as in two short ones', () => {
    const half = easeFactor(0.05, 6);
    expect(easeFactor(0.1, 6)).toBeCloseTo(1 - (1 - half) ** 2);
  });
});
