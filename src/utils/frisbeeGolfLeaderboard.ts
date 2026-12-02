import type { FrisbeeGolfHole, FrisbeeGolfPlayer, FrisbeeGolfRound } from '@/types/scorebook';

export interface LeaderboardEntry {
  playerId: string;
  userId?: string;
  displayName: string;
  color?: string;
  photoURL?: string;
  holesPlayed: number;
  total: number;
  parThrough: number;
  overUnder: number;
  disqualified: boolean;
}

const sumHoles = (holes: FrisbeeGolfHole[], scoresByHole: Record<number, number> | undefined) => {
  if (!scoresByHole) return { total: 0, holesPlayed: 0, parThrough: 0 };
  let total = 0;
  let holesPlayed = 0;
  let parThrough = 0;
  for (const hole of holes) {
    const score = scoresByHole[hole.number];
    if (typeof score === 'number') {
      total += score;
      parThrough += hole.par;
      holesPlayed += 1;
    }
  }
  return { total, holesPlayed, parThrough };
};

export const computeLeaderboard = (
  round: Pick<FrisbeeGolfRound, 'holes' | 'players' | 'scores'> & { disqualifiedPlayerIds?: string[] }
): LeaderboardEntry[] => {
  const disqualified = new Set(round.disqualifiedPlayerIds ?? []);
  const entries: LeaderboardEntry[] = round.players.map((player: FrisbeeGolfPlayer) => {
    const { total, holesPlayed, parThrough } = sumHoles(round.holes, round.scores[player.id]);
    return {
      playerId: player.id,
      userId: player.userId,
      displayName: player.displayName,
      color: player.color,
      photoURL: player.photoURL,
      holesPlayed,
      total,
      parThrough,
      overUnder: total - parThrough,
      disqualified: disqualified.has(player.id)
    };
  });

  return entries.sort((a, b) => {
    // Disqualified players always sink below everyone else, regardless of score.
    if (a.disqualified !== b.disqualified) return a.disqualified ? 1 : -1;
    if (a.holesPlayed === 0 && b.holesPlayed === 0) return 0;
    if (a.holesPlayed === 0) return 1;
    if (b.holesPlayed === 0) return -1;
    if (a.overUnder !== b.overUnder) return a.overUnder - b.overUnder;
    return a.total - b.total;
  });
};

export const formatOverUnder = (value: number): string => {
  if (value === 0) return 'E';
  return value > 0 ? `+${value}` : `${value}`;
};

const MEDALS = ['🥇', '🥈', '🥉'];

/** Gold/silver/bronze medal for the top three finishers; null beyond third place. */
export const medalForRank = (index: number): string | null => MEDALS[index] ?? null;

/** One line for a round card: who won, or who is ahead so far. Null before any score counts. */
export const roundSummary = (
  round: Pick<FrisbeeGolfRound, 'status' | 'holes' | 'players' | 'scores'> & { disqualifiedPlayerIds?: string[] }
): string | null => {
  if (round.status === 'setup') return null;
  const ranked = computeLeaderboard(round).filter(entry => !entry.disqualified && entry.holesPlayed > 0);
  const best = ranked[0];
  if (!best) return null;
  const tied = ranked.filter(entry => entry.overUnder === best.overUnder && entry.total === best.total).length > 1;
  const score = formatOverUnder(best.overUnder);
  if (round.status === 'completed') return tied ? `Tie at ${score}` : `🏆 ${best.displayName} (${score})`;
  return tied ? `Tied at ${score}` : `${best.displayName} leads (${score})`;
};
