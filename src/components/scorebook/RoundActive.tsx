'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

import {
  clearFrisbeeGolfScore,
  completeFrisbeeGolfRound,
  getFrisbeeGolfRound,
  setFrisbeeGolfCurrentHole,
  setFrisbeeGolfScore
} from '@/api/scorebook';
import { useFrisbeeGolfRoundSync } from '@/hooks/useFrisbeeGolfRoundSync';
import { Button } from '@/components/Button';
import { IconButton, MinusIcon, PlusIcon } from '@/components/oishii/OishiiUI';
import { ChevronIcon, DqBadge, GearIcon, SECTION_TITLE_CLASS } from '@/components/scorebook/ScorebookUI';
import { computeLeaderboard, formatOverUnder, medalForRank } from '@/utils/frisbeeGolfLeaderboard';
import { PlayerAvatar } from '@/components/scorebook/PlayerAvatar';
import { PlayerScoreEntry } from '@/components/scorebook/PlayerScoreEntry';
import { ScorecardGrid } from '@/components/scorebook/ScorecardGrid';
import { RoundControlsModal } from '@/components/scorebook/RoundControlsModal';
import type { FrisbeeGolfRound } from '@/types/scorebook';

interface RoundActiveProps {
  initialRound: FrisbeeGolfRound;
  isOwner: boolean;
  currentUserId: string;
}

export const RoundActive = ({ initialRound, isOwner, currentUserId }: RoundActiveProps) => {
  const router = useRouter();
  const [round, setRound] = useState(initialRound);
  const [viewedHole, setViewedHole] = useState(initialRound.currentHole ?? initialRound.holes[0]?.number ?? 1);
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [holePending, setHolePending] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [view, setView] = useState<'manage' | 'grid' | 'mine'>('manage');

  // The gamemaster is only "playing" if they're also on the roster; that gates the My Score tab.
  const myPlayer = round.players.find(p => p.kind === 'user' && p.userId === currentUserId);

  const tabClass = (active: boolean) =>
    `cursor-pointer rounded-lg px-4 py-1.5 font-medium transition-colors ${
      active ? 'bg-accent text-on-accent' : 'text-muted hover:text-fg'
    }`;

  useFrisbeeGolfRoundSync(initialRound.id, fresh => {
    // Status change (completed) or losing control (gamemaster reassigned) re-routes via the server.
    const stillControls =
      fresh.ownerUserId === currentUserId || (fresh.gamemasterUserId ?? fresh.ownerUserId) === currentUserId;
    if (fresh.status !== 'active' || !stillControls) {
      router.refresh();
      return;
    }
    setRound(fresh);
  });

  const leaderboard = useMemo(() => computeLeaderboard(round), [round]);

  // The "live" hole drives every player's screen; "viewed" is the gamemaster's local
  // cursor for reviewing/fixing any hole without moving the group.
  const liveHole = round.currentHole ?? round.holes[0]?.number ?? 1;
  const viewedIndexRaw = round.holes.findIndex(h => h.number === viewedHole);
  const viewedIndex = viewedIndexRaw < 0 ? 0 : viewedIndexRaw;
  const hole = round.holes[viewedIndex];
  const isFirstHole = viewedIndex <= 0;
  const isLastHole = viewedIndex >= round.holes.length - 1;
  const viewingLive = hole.number === liveHole;
  const nextHoleNumber = round.holes[viewedIndex + 1]?.number;

  const gamemasterUserId = round.gamemasterUserId ?? round.ownerUserId;
  const gamemasterName =
    round.players.find(p => p.kind === 'user' && p.userId === gamemasterUserId)?.displayName ?? 'Owner';

  // Move the shared live hole (what players score) and follow it with the local view.
  const setLiveHole = async (holeNumber: number) => {
    setHolePending(true);
    try {
      const updated = await setFrisbeeGolfCurrentHole(round.id, holeNumber);
      if (updated) setRound(updated);
      setViewedHole(holeNumber);
    } catch (err) {
      console.error(err);
    } finally {
      setHolePending(false);
    }
  };

  const adjustScore = async (playerId: string, delta: number) => {
    const existing = round.scores[playerId]?.[hole.number];
    const next = Math.max(1, (typeof existing === 'number' ? existing : hole.par) + delta);
    if (existing === next) return;
    const key = `${playerId}-${hole.number}`;
    setPendingKey(key);
    try {
      const updated = await setFrisbeeGolfScore(round.id, playerId, hole.number, next);
      if (updated) setRound(updated);
    } catch (err) {
      console.error(err);
    } finally {
      setPendingKey(null);
    }
  };

  const clearScore = async (playerId: string) => {
    if (round.scores[playerId]?.[hole.number] === undefined) return;
    const key = `${playerId}-${hole.number}`;
    setPendingKey(key);
    try {
      await clearFrisbeeGolfScore(round.id, playerId, hole.number);
      const fresh = await getFrisbeeGolfRound(round.id);
      if (fresh) setRound(fresh);
    } catch (err) {
      console.error(err);
    } finally {
      setPendingKey(null);
    }
  };

  const missingScores = round.players.reduce((acc, player) => {
    const playerScores = round.scores[player.id] || {};
    const missing = round.holes.filter(h => typeof playerScores[h.number] !== 'number').length;
    return acc + missing;
  }, 0);

  const handleComplete = async () => {
    if (missingScores > 0) {
      const ok = window.confirm(
        `${missingScores} score${missingScores === 1 ? ' is' : 's are'} still missing. Complete the round anyway?`
      );
      if (!ok) return;
    }
    setCompleting(true);
    try {
      await completeFrisbeeGolfRound(round.id);
      router.refresh();
    } catch (err) {
      console.error(err);
      setCompleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl sm:space-y-8">
      <div className="flex justify-center">
        <div className="inline-flex rounded-xl border border-line bg-surface p-1 text-sm">
          <button type="button" onClick={() => setView('manage')} className={tabClass(view === 'manage')}>
            Manage Round
          </button>
          <button type="button" onClick={() => setView('grid')} className={tabClass(view === 'grid')}>
            Scorecard
          </button>
          {myPlayer && (
            <button type="button" onClick={() => setView('mine')} className={tabClass(view === 'mine')}>
              My Score
            </button>
          )}
        </div>
      </div>

      {view === 'mine' && myPlayer ? (
        <PlayerScoreEntry round={round} myPlayer={myPlayer} onRoundUpdate={setRound} />
      ) : view === 'grid' ? (
        <ScorecardGrid round={round} canEdit onRoundUpdate={setRound} />
      ) : (
        <>
      <section className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface p-3">
        <span className="min-w-0 truncate text-sm text-muted">
          Gamemaster: <span className="font-medium text-fg">{gamemasterName}</span>
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowSettings(true)}
        >
          <GearIcon />
          Round settings
        </Button>
      </section>

      <section>
        <h2 className={SECTION_TITLE_CLASS}>Leaderboard</h2>
        <ol className="m-0 list-none divide-y divide-line rounded-xl border border-line bg-surface p-0">
          {leaderboard.map((entry, index) => {
            const medal = !entry.disqualified && entry.holesPlayed > 0 ? medalForRank(index) : null;
            return (
              <li key={entry.playerId} className="flex items-center justify-between gap-3 p-3">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <span className="w-5 shrink-0 text-right text-sm text-subtle">
                    {entry.disqualified ? '' : (medal ?? `${index + 1}.`)}
                  </span>
                  <PlayerAvatar
                    userId={entry.userId}
                    displayName={entry.displayName}
                    photoURL={entry.photoURL}
                    color={entry.color}
                  />
                  <span
                    className={`truncate font-medium ${
                      entry.disqualified ? 'text-subtle line-through' : 'text-fg'
                    }`}
                  >
                    {entry.displayName}
                  </span>
                  {entry.disqualified && (
                    <DqBadge />
                  )}
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-mono text-fg">{entry.total}</div>
                  <div className="whitespace-nowrap text-xs text-muted">
                    {formatOverUnder(entry.overUnder)} · {entry.holesPlayed}/{round.holes.length}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section>
        <div className="flex items-center justify-between mb-2">
          <IconButton
            label="Previous hole"
            className="h-11 w-11 border border-line"
            onClick={() => setViewedHole(round.holes[viewedIndex - 1].number)}
            disabled={isFirstHole}
          >
            <ChevronIcon direction="left" />
          </IconButton>
          <div className="text-center">
            <div className="text-xs uppercase tracking-wider text-muted">
              Hole {hole.number} of {round.holes.length}
            </div>
            <div className="font-oswald text-3xl text-fg">Par {hole.par}</div>
            {viewingLive ? (
              <span className="mt-1 inline-block rounded bg-success/15 px-2 py-0.5 text-xs font-medium text-success">
                Live hole
              </span>
            ) : (
              <span className="mt-1 inline-block text-xs text-muted">
                Reviewing · players are on hole {liveHole}
              </span>
            )}
          </div>
          <IconButton
            label="Next hole"
            className="h-11 w-11 border border-line"
            onClick={() => setViewedHole(round.holes[viewedIndex + 1].number)}
            disabled={isLastHole}
          >
            <ChevronIcon direction="right" />
          </IconButton>
        </div>

        <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
          {viewingLive ? (
            !isLastHole && (
              <Button
                onClick={() => setLiveHole(nextHoleNumber)}
                disabled={holePending}
              >
                Advance group to hole {nextHoleNumber} →
              </Button>
            )
          ) : (
            <>
              <Button
                variant="ghost"
                onClick={() => setViewedHole(liveHole)}
              >
                Jump to live hole
              </Button>
              <Button
                onClick={() => setLiveHole(hole.number)}
                disabled={holePending}
              >
                Set hole {hole.number} as current
              </Button>
            </>
          )}
        </div>

        <ul className="m-0 list-none space-y-2 p-0">
          {round.players.map(player => {
            const score = round.scores[player.id]?.[hole.number];
            const key = `${player.id}-${hole.number}`;
            const isPending = pendingKey === key;
            return (
              <li
                key={player.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface p-3"
              >
                <span className="flex min-w-0 items-center gap-2 font-medium text-fg">
                  <PlayerAvatar
                    userId={player.userId}
                    displayName={player.displayName}
                    photoURL={player.photoURL}
                    color={player.color}
                  />
                  <span className="truncate">{player.displayName}</span>
                </span>
                <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                  <IconButton
                    label="Decrease score"
                    className="h-11 w-11 border border-line"
                    onClick={() => adjustScore(player.id, -1)}
                    disabled={isPending || score === 1}
                  >
                    <MinusIcon />
                  </IconButton>
                  <span className="text-2xl text-fg font-mono min-w-[2ch] text-center">
                    {typeof score === 'number' ? score : '—'}
                  </span>
                  <IconButton
                    label="Increase score"
                    className="h-11 w-11 border border-line"
                    onClick={() => adjustScore(player.id, 1)}
                    disabled={isPending}
                  >
                    <PlusIcon />
                  </IconButton>
                  {typeof score === 'number' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => clearScore(player.id)}
                      disabled={isPending}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <RoundControlsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        round={round}
        isOwner={isOwner}
        onRoundUpdate={setRound}
      />

      {isLastHole && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          <div className="min-w-0 flex-1 text-sm text-muted">
            {missingScores === 0
              ? 'All scores entered. Ready to complete the round.'
              : `${missingScores} score${missingScores === 1 ? '' : 's'} still missing.`}
          </div>
          <Button
            onClick={handleComplete}
            disabled={completing}
          >
            {completing ? 'Completing…' : 'Complete round'}
          </Button>
        </div>
      )}
        </>
      )}
    </div>
  );
};
