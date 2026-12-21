import type {
  BattleshitArt,
  BattleshitShipDef,
  BattleshitSoundId,
  BattleshitVolumes,
  BattleshitVolumeType
} from '@/types/battleshit';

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

// Ships face right at 32 px per cell. Water is a 2×2 cell tile.
export const BATTLESHIT_ART: BattleshitArt = {
  ships: {
    carrier: '/battleshit/carrier.png',
    battleship: '/battleshit/battleship.png',
    cruiser: '/battleshit/cruiser.png',
    submarine: '/battleshit/submarine.png',
    patrol: '/battleshit/patrol.png'
  },
  water: '/battleshit/water.png',
  plunger: '/battleshit/plunger.png',
  splash: '/battleshit/splash.png',
  captain: '/battleshit/captain.png',
  title: '/battleshit/title.png'
};

// Takes per sound, one picked at random on each play
export const BATTLESHIT_SOUNDS: Record<BattleshitSoundId, string[]> = {
  miss: ['/battleshit/audio/miss.mp3'],
  hit: ['/battleshit/audio/hit.mp3'],
  sink: ['/battleshit/audio/sink.mp3'],
  win: ['/battleshit/audio/win.mp3'],
  voiceStart: ['/battleshit/audio/voice-start.mp3'],
  voiceSunk: ['/battleshit/audio/voice-sunk-1.mp3', '/battleshit/audio/voice-sunk-2.mp3'],
  voiceLow: ['/battleshit/audio/voice-low.mp3'],
  voiceWin: ['/battleshit/audio/voice-win.mp3'],
  voiceLose: ['/battleshit/audio/voice-lose.mp3']
};

export const BATTLESHIT_VOLUME_TYPES: { id: BattleshitVolumeType; label: string }[] = [
  { id: 'effects', label: 'Effects' },
  { id: 'voice', label: 'Captain' },
  { id: 'music', label: 'Music' }
];

export const DEFAULT_VOLUMES: BattleshitVolumes = { effects: 100, voice: 100, music: 100 };

// loopEnd is the last bar line before the track fades out, in seconds (0.6 s per beat).
export const BATTLESHIT_MUSIC = { src: '/battleshit/audio/music.mp3', loopEnd: 57.6 };
