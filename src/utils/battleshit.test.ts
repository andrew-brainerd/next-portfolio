import { describe, expect, it } from 'vitest';

import { BOARD_SIZE, FLEET, LOW_PLUNGERS, START_PLUNGERS } from '@/constants/battleshit';
import type { BattleshitGame, BattleshitShip } from '@/types/battleshit';
import {
  EMPTY_STATS,
  canFire,
  cellName,
  createGame,
  fire,
  isSunk,
  moveFocus,
  placeFleet,
  readVolumes,
  recordResult,
  startGame,
  statusText,
  volumeGain
} from './battleshit';

// Small repeatable generator, so a failing layout can be replayed
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const PATROL: BattleshitShip = { id: 'patrol', name: 'The Dingleboat', size: 2, cells: [0, 1], vertical: false };
const SUB: BattleshitShip = { id: 'submarine', name: 'The Floater', size: 3, cells: [16, 24, 32], vertical: true };

const playing = (overrides: Partial<BattleshitGame> = {}): BattleshitGame => ({
  ...createGame([PATROL, SUB]),
  phase: 'playing',
  ...overrides
});

const fireAll = (game: BattleshitGame, cells: number[]) => cells.reduce((state, cell) => fire(state, cell).game, game);

describe('placeFleet', () => {
  it('keeps every ship whole, in line and off the others', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const ships = placeFleet(FLEET, seeded(seed));
      const cells = ships.flatMap(ship => ship.cells);
      expect(ships.map(ship => ship.cells.length)).toEqual(FLEET.map(def => def.size));
      expect(new Set(cells).size).toBe(cells.length);
      expect(cells.every(cell => cell >= 0 && cell < BOARD_SIZE * BOARD_SIZE)).toBe(true);
      for (const { cells: own, vertical } of ships) {
        const lanes = own.map(cell => (vertical ? cell % BOARD_SIZE : Math.floor(cell / BOARD_SIZE)));
        expect(new Set(lanes).size).toBe(1);
      }
    }
  });

  it('uses both directions and reaches the far corner', () => {
    const ships = Array.from({ length: 300 }, (_, i) => placeFleet(FLEET, seeded(i + 1))).flat();
    expect(ships.some(ship => ship.vertical)).toBe(true);
    expect(ships.some(ship => !ship.vertical)).toBe(true);
    expect(ships.some(ship => ship.cells.includes(BOARD_SIZE * BOARD_SIZE - 1))).toBe(true);
  });
});

describe('fire', () => {
  it('spends a plunger only on a miss', () => {
    const miss = fire(playing(), 63);
    expect(miss.events).toEqual(['miss']);
    expect(miss.game.plungers).toBe(START_PLUNGERS - 1);
    const hit = fire(playing(), 0);
    expect(hit.events).toEqual(['hit']);
    expect(hit.game.plungers).toBe(START_PLUNGERS);
  });

  it('ignores a cell already fired on, and any cell outside a game', () => {
    const { game } = fire(playing(), 63);
    expect(fire(game, 63)).toEqual({ game, events: [] });
    expect(canFire(game, 63)).toBe(false);
    expect(fire(createGame([PATROL]), 0).events).toEqual([]);
  });

  it('leaves the previous state alone', () => {
    const before = playing();
    fire(before, 0);
    expect(before.shots.every(shot => shot === null)).toBe(true);
  });

  it('sinks a ship once all its cells are hit', () => {
    const { game, events } = fire(fireAll(playing(), [0]), 1);
    expect(events).toEqual(['hit', 'sunk']);
    expect(isSunk(game, PATROL)).toBe(true);
    expect(isSunk(game, SUB)).toBe(false);
    expect(game.phase).toBe('playing');
  });

  it('wins when the last ship sinks', () => {
    const { game, events } = fire(fireAll(playing(), [0, 1, 16, 24]), 32);
    expect(events).toEqual(['hit', 'sunk', 'won']);
    expect(game.phase).toBe('won');
  });

  it('warns once when plungers run low', () => {
    const low = fire(playing({ plungers: LOW_PLUNGERS + 1 }), 63);
    expect(low.events).toEqual(['miss', 'low']);
    expect(fire(low.game, 62).events).toEqual(['miss']);
  });

  it('loses on the last plunger', () => {
    const { game, events } = fire(playing({ plungers: 1 }), 63);
    expect(events).toEqual(['miss', 'lost']);
    expect(game.phase).toBe('lost');
    expect(canFire(game, 0)).toBe(false);
  });
});

describe('startGame', () => {
  it('starts with the full fleet, an untouched board and every plunger', () => {
    const game = startGame(seeded(7));
    expect(game.phase).toBe('playing');
    expect(game.ships).toHaveLength(FLEET.length);
    expect(game.shots).toHaveLength(BOARD_SIZE * BOARD_SIZE);
    expect(game.plungers).toBe(START_PLUNGERS);
  });
});

describe('moveFocus', () => {
  it('moves with the arrows and stops at the edges', () => {
    expect(moveFocus(9, 'ArrowUp')).toBe(1);
    expect(moveFocus(9, 'ArrowDown')).toBe(17);
    expect(moveFocus(9, 'ArrowLeft')).toBe(8);
    expect(moveFocus(9, 'ArrowRight')).toBe(10);
    expect(moveFocus(7, 'ArrowRight')).toBe(7);
    expect(moveFocus(0, 'ArrowUp')).toBe(0);
    expect(moveFocus(0, 'x')).toBeNull();
  });
});

describe('recordResult', () => {
  it('counts wins and losses and keeps the best win', () => {
    const won = recordResult(EMPTY_STATS, playing({ phase: 'won', plungers: 6 }));
    expect(won).toEqual({ played: 1, won: 1, best: 6 });
    expect(recordResult(won, playing({ phase: 'won', plungers: 2 }))).toEqual({ played: 2, won: 2, best: 6 });
    expect(recordResult(won, playing({ phase: 'lost', plungers: 0 }))).toEqual({ played: 2, won: 1, best: 6 });
  });

  it('ignores an unfinished game', () => {
    expect(recordResult(EMPTY_STATS, playing())).toBe(EMPTY_STATS);
  });
});

describe('statusText', () => {
  it('describes the last shot', () => {
    expect(cellName(0)).toBe('A1');
    expect(cellName(63)).toBe('H8');
    expect(statusText(playing())).toBe('Pick a spot and plunge.');
    expect(statusText(fireAll(playing(), [63]))).toBe('H8: just water.');
    expect(statusText(fireAll(playing(), [0]))).toBe('A1: direct hit!');
    expect(statusText(fireAll(playing(), [0, 1]))).toBe('B1: you flushed The Dingleboat!');
    expect(statusText(playing({ phase: 'won', plungers: 1 }))).toContain('1 plunger to spare');
  });
});

describe('volumes', () => {
  it('falls back to full volume for missing or invalid values', () => {
    expect(readVolumes(undefined)).toEqual({ effects: 100, voice: 100, music: 100 });
    expect(readVolumes(null)).toEqual({ effects: 100, voice: 100, music: 100 });
    expect(readVolumes({ effects: 0, music: NaN })).toEqual({ effects: 0, voice: 100, music: 100 });
  });

  it('keeps values between 0 and 100', () => {
    expect(readVolumes({ effects: -5, voice: 40, music: 900 })).toEqual({ effects: 0, voice: 40, music: 100 });
  });

  it('turns a percent into a gain', () => {
    expect(volumeGain(0)).toBe(0);
    expect(volumeGain(50)).toBe(0.25);
    expect(volumeGain(100)).toBe(1);
  });
});
