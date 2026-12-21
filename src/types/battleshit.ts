export type BattleshitShipId = 'carrier' | 'battleship' | 'cruiser' | 'submarine' | 'patrol';

export interface BattleshitShipDef {
  id: BattleshitShipId;
  name: string;
  size: number;
}

export interface BattleshitShip extends BattleshitShipDef {
  // Board indexes from bow end to stern end, always in ascending order
  cells: number[];
  vertical: boolean;
}

export type BattleshitPhase = 'title' | 'playing' | 'won' | 'lost';

export type BattleshitShot = 'hit' | 'miss';

export interface BattleshitGame {
  phase: BattleshitPhase;
  ships: BattleshitShip[];
  shots: (BattleshitShot | null)[];
  plungers: number;
  lastCell: number | null;
}

export type BattleshitEvent = 'miss' | 'hit' | 'sunk' | 'low' | 'won' | 'lost';

export interface BattleshitStats {
  played: number;
  won: number;
  // Most plungers left over in a win
  best: number | null;
}

export type BattleshitSoundId =
  | 'miss'
  | 'hit'
  | 'sink'
  | 'win'
  | 'voiceStart'
  | 'voiceSunk'
  | 'voiceLow'
  | 'voiceWin'
  | 'voiceLose';

export type BattleshitVolumeType = 'effects' | 'voice' | 'music';

// Percent, 0 to 100
export type BattleshitVolumes = Record<BattleshitVolumeType, number>;

export interface BattleshitArt {
  ships: Record<BattleshitShipId, string>;
  water: string;
  plunger: string;
  splash: string;
  captain: string;
  title: string;
}
