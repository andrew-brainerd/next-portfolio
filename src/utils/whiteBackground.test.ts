import { describe, expect, it } from 'vitest';

import { clearWhiteBackground } from '@/utils/whiteBackground';

const SIZE = 7;

const picture = (levelAt: (x: number, y: number) => number) => {
  const pixels = new Uint8ClampedArray(SIZE * SIZE * 4);
  for (let index = 0; index < SIZE * SIZE; index++) {
    const level = levelAt(index % SIZE, Math.floor(index / SIZE));
    pixels.set([level, level, level, 255], index * 4);
  }
  return pixels;
};

const alphaAt = (pixels: Uint8ClampedArray, x: number, y: number) => pixels[(y * SIZE + x) * 4 + 3];
const inside = (value: number, from: number, to: number) => value >= from && value <= to;

describe('clearWhiteBackground', () => {
  it('clears the surroundings but keeps white inside the product', () => {
    const pixels = picture((x, y) => {
      if (x === 3 && y === 3) return 255;
      return inside(x, 2, 4) && inside(y, 2, 4) ? 20 : 255;
    });
    expect(clearWhiteBackground(pixels, SIZE, SIZE)).toBe(true);
    expect(alphaAt(pixels, 0, 0)).toBe(0);
    expect(alphaAt(pixels, 1, 3)).toBe(0);
    expect(alphaAt(pixels, 2, 2)).toBe(255);
    expect(alphaAt(pixels, 3, 3)).toBe(255);
  });

  it('softens pale edge pixels', () => {
    const pixels = picture((x, y) => (inside(x, 2, 4) && inside(y, 2, 4) ? 215 : 255));
    clearWhiteBackground(pixels, SIZE, SIZE);
    expect(alphaAt(pixels, 2, 2)).toBeGreaterThan(0);
    expect(alphaAt(pixels, 2, 2)).toBeLessThan(255);
    expect(alphaAt(pixels, 3, 3)).toBe(255);
  });

  it('leaves photos without a white background alone', () => {
    const pixels = picture(() => 120);
    const before = pixels.slice();
    expect(clearWhiteBackground(pixels, SIZE, SIZE)).toBe(false);
    expect(pixels).toEqual(before);
  });

  it('leaves an all-white picture alone', () => {
    const pixels = picture(() => 255);
    expect(clearWhiteBackground(pixels, SIZE, SIZE)).toBe(false);
    expect(alphaAt(pixels, 0, 0)).toBe(255);
  });
});
