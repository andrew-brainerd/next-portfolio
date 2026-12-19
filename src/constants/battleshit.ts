import type { BattleshitArt, BattleshitShipDef, BattleshitSoundId } from '@/types/battleshit';

export const BOARD_SIZE = 8;

// Tuned by simulation (spec docs/specs/battleshit.md D-5): careful play wins about two games in three.
export const START_PLUNGERS = 24;

export const LOW_PLUNGERS = 5;

export const FLEET: BattleshitShipDef[] = [
  { id: 'carrier', name: 'The Log Carrier', size: 5 },
  { id: 'battleship', name: 'The Battleshit', size: 4 },
  { id: 'cruiser', name: 'The Corn Cruiser', size: 3 },
  { id: 'submarine', name: 'The Floater', size: 3 },
  { id: 'patrol', name: 'The Dingleboat', size: 2 }
];

export const BATTLESHIT_STATS_KEY = 'battleshit:stats';

// Null draws the placeholder shapes. Ships face right at 32 px per cell.
export const BATTLESHIT_ART: BattleshitArt | null = null;

// Takes per sound, one picked at random on each play. An empty list is silent.
export const BATTLESHIT_SOUNDS: Record<BattleshitSoundId, string[]> = {
  miss: [],
  hit: [],
  sink: [],
  win: [],
  lose: [],
  voiceStart: [],
  voiceSunk: [],
  voiceLow: [],
  voiceWin: [],
  voiceLose: []
};

export const BATTLESHIT_MUSIC: string | null = null;
