import { describe, expect, it } from 'vitest';

import type { BattleshitShip } from '@/types/battleshit';
import { createGame } from '@/utils/battleshit';
import { cameraPosition, cellAt, cellCenter, cellStates, fitDistance, shipPlacement } from '@/utils/battleshit3d';

const ship = (cells: number[], vertical: boolean): BattleshitShip => ({
  id: 'cruiser',
  name: 'The Corn Cruiser',
  size: cells.length,
  cells,
  vertical
});

describe('cellCenter and cellAt', () => {
  it('puts A1 at the back left and H8 at the front right', () => {
    expect(cellCenter(0)).toEqual([-3.5, -3.5]);
    expect(cellCenter(63)).toEqual([3.5, 3.5]);
  });

  it('finds every cell back from its center', () => {
    for (let cell = 0; cell < 64; cell++) expect(cellAt(...cellCenter(cell))).toBe(cell);
  });

  it('is null off the board', () => {
    expect(cellAt(-4.01, 0)).toBeNull();
    expect(cellAt(0, 4)).toBeNull();
    expect(cellAt(3.99, 3.99)).toBe(63);
  });
});

describe('shipPlacement', () => {
  it('centers a horizontal ship on its cells', () => {
    expect(shipPlacement(ship([0, 1, 2], false))).toEqual({ x: -2.5, z: -3.5, vertical: false });
  });

  it('centers a vertical ship on its cells', () => {
    expect(shipPlacement(ship([7, 15], true))).toEqual({ x: 3.5, z: -3, vertical: true });
  });
});

describe('fitDistance', () => {
  it('is set by the height on a wide canvas', () => {
    const distance = fitDistance({ fov: 90, aspect: 2, halfWidth: 1, halfHeight: 1 });
    expect(distance).toBeCloseTo(1);
  });

  it('backs off on a narrow canvas so the width still fits', () => {
    const distance = fitDistance({ fov: 90, aspect: 0.5, halfWidth: 1, halfHeight: 1 });
    expect(distance).toBeCloseTo(2);
  });
});

describe('cameraPosition', () => {
  it('looks straight down at 90 degrees', () => {
    const [x, y, z] = cameraPosition(10, 90);
    expect(x).toBe(0);
    expect(y).toBeCloseTo(10);
    expect(z).toBeCloseTo(0);
  });

  it('sits in front of the bowl at lower angles', () => {
    const [, y, z] = cameraPosition(10, 30);
    expect(y).toBeCloseTo(5);
    expect(z).toBeCloseTo(8.66, 2);
  });
});

describe('cellStates', () => {
  it('marks misses and hits for the shader', () => {
    const game = createGame();
    game.shots[0] = 'miss';
    game.shots[9] = 'hit';
    const states = cellStates(game);
    expect(states).toHaveLength(64);
    expect([states[0], states[9], states[1]]).toEqual([1, 2, 0]);
  });
});
