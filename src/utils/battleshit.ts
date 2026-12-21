import { BOARD_SIZE, DEFAULT_VOLUMES, FLEET, LOW_PLUNGERS, START_PLUNGERS } from '@/constants/battleshit';
import type {
  BattleshitEvent,
  BattleshitGame,
  BattleshitShip,
  BattleshitShipDef,
  BattleshitStats,
  BattleshitVolumes
} from '@/types/battleshit';

const CELL_COUNT = BOARD_SIZE * BOARD_SIZE;

export const EMPTY_STATS: BattleshitStats = { played: 0, won: 0, best: null };

const shipCells = (start: number, size: number, vertical: boolean) =>
  Array.from({ length: size }, (_, i) => start + i * (vertical ? BOARD_SIZE : 1));

/** Every spot a ship fits without leaving the board or crossing a taken cell. */
const openSpots = (size: number, taken: ReadonlySet<number>) => {
  const spots: { cells: number[]; vertical: boolean }[] = [];
  for (let start = 0; start < CELL_COUNT; start++) {
    const row = Math.floor(start / BOARD_SIZE);
    const col = start % BOARD_SIZE;
    for (const vertical of [false, true]) {
      if ((vertical ? row : col) + size > BOARD_SIZE) continue;
      const cells = shipCells(start, size, vertical);
      if (!cells.some(cell => taken.has(cell))) spots.push({ cells, vertical });
    }
  }
  return spots;
};

// Expects the fleet largest first, so a later ship always has room.
export const placeFleet = (fleet: BattleshitShipDef[], rng: () => number = Math.random): BattleshitShip[] => {
  const taken = new Set<number>();
  return fleet.map(def => {
    const spots = openSpots(def.size, taken);
    const spot = spots[Math.floor(rng() * spots.length)];
    spot.cells.forEach(cell => taken.add(cell));
    return { ...def, ...spot };
  });
};

export const createGame = (ships: BattleshitShip[] = []): BattleshitGame => ({
  phase: 'title',
  ships,
  shots: Array(CELL_COUNT).fill(null),
  plungers: START_PLUNGERS,
  lastCell: null
});

export const startGame = (rng: () => number = Math.random): BattleshitGame => ({
  ...createGame(placeFleet(FLEET, rng)),
  phase: 'playing'
});

export const isSunk = (game: BattleshitGame, ship: BattleshitShip) => ship.cells.every(cell => game.shots[cell] === 'hit');

export const canFire = (game: BattleshitGame, cell: number) => game.phase === 'playing' && game.shots[cell] === null;

/** Fires at a cell. The events are in the order they should be announced. */
export const fire = (game: BattleshitGame, cell: number): { game: BattleshitGame; events: BattleshitEvent[] } => {
  if (!canFire(game, cell)) return { game, events: [] };

  const ship = game.ships.find(candidate => candidate.cells.includes(cell));
  const next: BattleshitGame = {
    ...game,
    shots: game.shots.with(cell, ship ? 'hit' : 'miss'),
    plungers: ship ? game.plungers : game.plungers - 1,
    lastCell: cell
  };

  if (!ship) {
    if (next.plungers === 0) return { game: { ...next, phase: 'lost' }, events: ['miss', 'lost'] };
    return { game: next, events: next.plungers === LOW_PLUNGERS ? ['miss', 'low'] : ['miss'] };
  }
  if (!isSunk(next, ship)) return { game: next, events: ['hit'] };
  if (next.ships.every(other => isSunk(next, other))) {
    return { game: { ...next, phase: 'won' }, events: ['hit', 'sunk', 'won'] };
  }
  return { game: next, events: ['hit', 'sunk'] };
};

export const cellName = (cell: number) =>
  `${String.fromCharCode(65 + (cell % BOARD_SIZE))}${Math.floor(cell / BOARD_SIZE) + 1}`;

const ARROWS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1]
};

/** The cell an arrow key moves to, the same cell at an edge, or null for any other key. */
export const moveFocus = (cell: number, key: string): number | null => {
  const step = ARROWS[key];
  if (!step) return null;
  const clamp = (value: number) => Math.min(BOARD_SIZE - 1, Math.max(0, value));
  return clamp(Math.floor(cell / BOARD_SIZE) + step[0]) * BOARD_SIZE + clamp((cell % BOARD_SIZE) + step[1]);
};

export const recordResult = (stats: BattleshitStats, game: BattleshitGame): BattleshitStats => {
  if (game.phase !== 'won' && game.phase !== 'lost') return stats;
  const won = game.phase === 'won';
  return {
    played: stats.played + 1,
    won: stats.won + (won ? 1 : 0),
    best: won ? Math.max(stats.best ?? 0, game.plungers) : stats.best
  };
};

/** Saved volumes with anything missing or invalid replaced by its default. */
export const readVolumes = (stored: Partial<BattleshitVolumes> | null | undefined): BattleshitVolumes => {
  const read = (type: keyof BattleshitVolumes) => {
    const value = stored?.[type];
    return typeof value === 'number' && Number.isFinite(value)
      ? Math.min(100, Math.max(0, value))
      : DEFAULT_VOLUMES[type];
  };
  return { effects: read('effects'), voice: read('voice'), music: read('music') };
};

/** Squared, because loudness is not heard linearly: half way on the slider should sound about half as loud. */
export const volumeGain = (percent: number) => (percent / 100) ** 2;

/** What just happened, for the status line and the live region. */
export const statusText = (game: BattleshitGame): string => {
  if (game.phase === 'title') return 'Five ships are hiding in the bowl.';
  if (game.phase === 'won') return `The bowl is yours, with ${plural(game.plungers, 'plunger')} to spare!`;
  if (game.phase === 'lost') return 'Out of plungers. The bowl is clogged.';
  if (game.lastCell === null) return 'Pick a spot and plunge.';

  const { lastCell } = game;
  const where = cellName(lastCell);
  if (game.shots[lastCell] === 'miss') return `${where}: just water.`;
  const ship = game.ships.find(candidate => candidate.cells.includes(lastCell));
  return ship && isSunk(game, ship) ? `${where}: you flushed ${ship.name}!` : `${where}: direct hit!`;
};

const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`;
