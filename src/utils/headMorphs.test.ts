import { describe, expect, it } from 'vitest';

import { layerMorphs } from '@/utils/headMorphs';

const names = { blinkL: 0, squint: 1, smileL: 2 };

describe('layerMorphs', () => {
  it('adds to the pose without changing it', () => {
    const base = [0.2, 0, 0.1];
    expect(layerMorphs(base, names, { smileL: 0.5 })).toEqual([0.2, 0, 0.6]);
    expect(base).toEqual([0.2, 0, 0.1]);
  });

  it('gives the same result every frame while the pose holds still', () => {
    const base = [0, 0, 0];
    const first = layerMorphs(base, names, { squint: 0.12 });
    expect(layerMorphs(base, names, { squint: 0.12 })).toEqual(first);
  });

  it('never goes past full strength and skips unknown names', () => {
    expect(layerMorphs([0, 0, 0.8], names, { smileL: 0.5, wink: 1 })).toEqual([0, 0, 1]);
  });
});
