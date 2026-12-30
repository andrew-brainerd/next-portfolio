import type { Gaze, Point } from '@/types/headPortrait';

const HEAD_YAW = 0.5;
const HEAD_PITCH = 0.24;
const EYE_YAW = 0.3;
const EYE_PITCH = 0.16;
const REACH = 500;

/** A three-quarter pose with the eyes on the viewer, for when there is no pointer to follow. */
export const RESTING_GAZE: Gaze = { headYaw: 0.38, headPitch: -0.03, eyeYaw: -0.15, eyePitch: 0 };

const softClamp = (value: number): number => Math.tanh(value);

/** Head and eye angles, in radians, that look from `center` toward `pointer` (both in screen pixels). */
export const gazeToward = (pointer: Point, center: Point): Gaze => {
  const x = softClamp((pointer.x - center.x) / REACH);
  const y = softClamp((pointer.y - center.y) / REACH);
  return { headYaw: x * HEAD_YAW, headPitch: y * HEAD_PITCH, eyeYaw: x * EYE_YAW, eyePitch: y * EYE_PITCH };
};

/** Frame-rate independent easing factor for `current += (target - current) * factor`. */
export const easeFactor = (delta: number, speed: number): number => 1 - Math.exp(-delta * speed);
