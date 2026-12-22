import { create } from 'zustand';
import type { RollWithMeGame, Slot } from '@/types/rollWithMe';

interface RollWithMeStore {
  game: RollWithMeGame | null;
  selectedSlot: Slot | null;
  savesInFlight: number;
  setGame: (game: RollWithMeGame | null) => void;
  /** Takes a copy fetched from the server, unless it's behind what's already on screen. */
  setFetchedGame: (game: RollWithMeGame) => void;
  changeSaves: (by: 1 | -1) => void;
  setSelectedSlot: (slot: Slot | null) => void;
  resetSelection: () => void;
}

export const useRollWithMeStore = create<RollWithMeStore>(set => ({
  game: null,
  selectedSlot: null,
  savesInFlight: 0,
  setGame: game => set({ game }),
  setFetchedGame: game =>
    set(({ game: current, savesInFlight }) => {
      const behind = current?.id === game.id && (savesInFlight > 0 || game.updatedAt < current.updatedAt);
      return behind ? {} : { game };
    }),
  changeSaves: by => set(({ savesInFlight }) => ({ savesInFlight: savesInFlight + by })),
  setSelectedSlot: slot => set({ selectedSlot: slot }),
  resetSelection: () => set({ selectedSlot: null })
}));

export const getActivePlayerUid = (game: RollWithMeGame): string | null => {
  if (game.currentPlayer === 'player1') return game.player1.uid;
  return game.player2?.uid ?? null;
};

export const isMyTurn = (game: RollWithMeGame, uid: string | null | undefined): boolean => {
  if (!uid) return false;
  return getActivePlayerUid(game) === uid;
};

export const getOpponent = (game: RollWithMeGame, uid: string | null | undefined) => {
  if (!uid) return null;
  if (game.player1.uid === uid) return game.player2;
  if (game.player2?.uid === uid) return game.player1;
  return null;
};
