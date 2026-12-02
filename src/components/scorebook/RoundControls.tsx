'use client';

import { useEffect, useMemo, useState } from 'react';

import {
  addFrisbeeGolfPlayer,
  getFrisbeeGolfFamily,
  removeFrisbeeGolfPlayer,
  setFrisbeeGolfDisqualified,
  setFrisbeeGolfGamemaster,
  updateFrisbeeGolfHoles
} from '@/api/scorebook';
import { useFirebaseUser } from '@/hooks/useFirebaseUser';
import { SCOREBOOK_FRISBEE_GOLF_ROUTE } from 'constants/routes';
import { AuthMessage } from '@/components/auth/AuthButtons';
import { Button } from '@/components/Button';
import { IconButton, TrashIcon } from '@/components/oishii/OishiiUI';
import { DqBadge, FIELD_CLASS } from '@/components/scorebook/ScorebookUI';
import { NumberInput } from '@/components/scorebook/NumberInput';
import { PlayerAvatar } from '@/components/scorebook/PlayerAvatar';
import type { FrisbeeGolfFamilyMember, FrisbeeGolfRound } from '@/types/scorebook';

interface RoundControlsProps {
  round: FrisbeeGolfRound;
  isOwner: boolean;
  onRoundUpdate: (round: FrisbeeGolfRound) => void;
}

// Mid-round tools for the owner/gamemaster: reassign the gamemaster, adjust par,
// invite late joiners, and manage the roster once play is underway. Rendered
// inside the round-settings modal, which only controllers ever reach.
export const RoundControls = ({ round, isOwner, onRoundUpdate }: RoundControlsProps) => {
  const { user } = useFirebaseUser();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const [parDrafts, setParDrafts] = useState<Record<number, number>>(() =>
    Object.fromEntries(round.holes.map(h => [h.number, h.par]))
  );
  const parDirty = useMemo(() => round.holes.some(h => parDrafts[h.number] !== h.par), [round.holes, parDrafts]);

  const [family, setFamily] = useState<FrisbeeGolfFamilyMember[]>([]);
  const [inviteUrl, setInviteUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    getFrisbeeGolfFamily()
      .then(setFamily)
      .catch(() => setFamily([]));
  }, []);

  const availableFamily = useMemo(
    () => family.filter(member => !round.players.some(p => p.userId === member.userId)),
    [family, round.players]
  );

  const userPlayers = round.players.filter(p => p.kind === 'user' && p.userId);
  const gamemasterUserId = round.gamemasterUserId ?? round.ownerUserId;
  const gamemasterName = userPlayers.find(p => p.userId === gamemasterUserId)?.displayName ?? 'Owner';
  const ownerIsPlayer = userPlayers.some(p => p.userId === round.ownerUserId);
  // The gamemaster may be the owner (even when they aren't playing) or any user player.
  const gamemasterChoices = ownerIsPlayer
    ? userPlayers
    : [{ id: 'owner', kind: 'user' as const, userId: round.ownerUserId, displayName: 'You' }, ...userPlayers];

  useEffect(() => {
    const path = round.joinCode ? `/j/${round.joinCode}` : `${SCOREBOOK_FRISBEE_GOLF_ROUTE}/${round.id}/join`;
    setInviteUrl(`${window.location.origin}${path}`);
  }, [round.id, round.joinCode]);

  const runAction = async (action: () => Promise<FrisbeeGolfRound | undefined>) => {
    setPending(true);
    setError(null);
    try {
      const updated = await action();
      if (updated) onRoundUpdate(updated);
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please try again.');
    } finally {
      setPending(false);
    }
  };

  const handleSetGamemaster = (userId: string) => runAction(() => setFrisbeeGolfGamemaster(round.id, userId));

  const handleToggleDisqualified = (playerId: string, disqualified: boolean) =>
    runAction(() => setFrisbeeGolfDisqualified(round.id, playerId, disqualified));

  const handleSavePars = () => {
    const nextHoles = round.holes.map(h => ({ ...h, par: Math.max(1, parDrafts[h.number] || h.par) }));
    return runAction(() => updateFrisbeeGolfHoles(round.id, nextHoles));
  };

  const handleAddFamily = (userId: string) => {
    const member = family.find(m => m.userId === userId);
    if (!member) return;
    return runAction(() =>
      addFrisbeeGolfPlayer(round.id, { kind: 'user', userId: member.userId, displayName: member.displayName })
    );
  };

  const handleRemovePlayer = async (playerId: string, isSelfOwner = false) => {
    if (
      isSelfOwner &&
      !window.confirm('Remove yourself as a player? You’ll keep running the round, but your scores will be cleared.')
    ) {
      return;
    }
    setPending(true);
    setError(null);
    try {
      await removeFrisbeeGolfPlayer(round.id, playerId);
      onRoundUpdate({ ...round, players: round.players.filter(p => p.id !== playerId) });
    } catch (err) {
      console.error(err);
      setError('Could not remove player');
    } finally {
      setPending(false);
    }
  };

  // The owner can rejoin as a player after dropping out, since the invite link
  // just redirects them (they're already a participant).
  const handleAddSelf = () => {
    if (!user) return;
    return runAction(() =>
      addFrisbeeGolfPlayer(round.id, {
        kind: 'user',
        userId: user.uid,
        displayName: user.displayName || user.email || 'Player'
      })
    );
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy the link. Copy it manually.');
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(round.joinCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setError('Could not copy the code. Copy it manually.');
    }
  };

  return (
    <div className="space-y-8">
      <section>
        <h3 className="mb-1 font-oswald text-lg text-fg">Gamemaster</h3>
        <p className="mb-2 text-xs text-subtle">
          The gamemaster runs the round live — controlling the current hole and entering scores.
        </p>
        {isOwner ? (
          <select
            value={gamemasterUserId}
            onChange={e => handleSetGamemaster(e.target.value)}
            disabled={pending}
            aria-label="Gamemaster"
            className={FIELD_CLASS}
          >
            {gamemasterChoices.map(p => (
              <option key={p.userId} value={p.userId}>
                {p.displayName}
                {p.userId === round.ownerUserId ? ' (owner)' : ''}
              </option>
            ))}
          </select>
        ) : (
          <p className="text-sm font-medium text-fg">{gamemasterName}</p>
        )}
      </section>

      <section>
        <h3 className="mb-2 font-oswald text-lg text-fg">Adjust par</h3>
        <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
          {round.holes.map(hole => (
            <li key={hole.number} className="rounded-lg border border-line bg-surface-raised p-2 text-center">
              <div className="text-xs text-subtle mb-1">Hole {hole.number}</div>
              <NumberInput
                value={parDrafts[hole.number] ?? hole.par}
                onChange={n => setParDrafts(prev => ({ ...prev, [hole.number]: n }))}
                min={1}
                max={9}
                disabled={pending}
                fullWidth
                ariaLabel={`Par for hole ${hole.number}`}
              />
            </li>
          ))}
        </ul>
        {parDirty && (
          <Button variant="secondary" className="mt-3" onClick={handleSavePars} disabled={pending}>
            Save par changes
          </Button>
        )}
      </section>

      <section>
        <h3 className="mb-2 font-oswald text-lg text-fg">Players &amp; invites</h3>
        <ul className="m-0 list-none space-y-2 p-0">
          {round.players.map(player => {
            const isRoundOwner = player.userId === round.ownerUserId;
            const disqualified = (round.disqualifiedPlayerIds ?? []).includes(player.id);
            return (
              <li
                key={player.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface p-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <PlayerAvatar
                    userId={player.userId}
                    displayName={player.displayName}
                    photoURL={player.photoURL}
                    color={player.color}
                  />
                  <span className={`truncate ${disqualified ? 'text-subtle line-through' : 'text-fg'}`}>
                    {player.displayName}
                  </span>
                  {disqualified && (
                    <DqBadge />
                  )}
                  <span className="ml-1 text-xs text-subtle">{isRoundOwner ? 'owner' : player.kind}</span>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    className={disqualified ? 'text-link' : 'text-danger'}
                    onClick={() => handleToggleDisqualified(player.id, !disqualified)}
                    disabled={pending}
                  >
                    {disqualified ? 'Reinstate' : 'Disqualify'}
                  </Button>
                  {(!isRoundOwner || isOwner) && (
                    <IconButton
                      label={isRoundOwner ? 'Remove yourself as a player' : `Remove ${player.displayName}`}
                      onClick={() => handleRemovePlayer(player.id, isRoundOwner)}
                      disabled={pending}
                    >
                      <TrashIcon />
                    </IconButton>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        {isOwner && !ownerIsPlayer && (
          <Button variant="secondary" className="mt-3" onClick={handleAddSelf} disabled={pending || !user}>
            Add me as a player
          </Button>
        )}

        {availableFamily.length > 0 && (
          <div className="mt-4">
            <h4 className="mb-1 text-sm font-semibold text-muted">Add family</h4>
            <select
              value=""
              onChange={e => handleAddFamily(e.target.value)}
              disabled={pending}
              aria-label="Add family member"
              className={FIELD_CLASS}
            >
              <option value="" disabled>
                Add a family member…
              </option>
              {availableFamily.map(member => (
                <option key={member.userId} value={member.userId}>
                  {member.displayName}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="mt-4">
          <h4 className="mb-1 text-sm font-semibold text-muted">Invite with a link</h4>
          <p className="mb-2 text-xs text-subtle">
            Anyone with this link can sign in and join — even now that the round has started.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={inviteUrl}
              readOnly
              onFocus={e => e.target.select()}
              aria-label="Invite link"
              className={`${FIELD_CLASS} min-w-0 flex-1`}
            />
            <Button onClick={handleCopyInvite}>
              {copied ? 'Copied!' : 'Copy link'}
            </Button>
          </div>
          {round.joinCode && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs text-subtle">Or share this code:</span>
              <span className="font-mono text-lg font-bold tracking-[0.3em] text-fg">{round.joinCode}</span>
              <Button variant="secondary" size="sm" onClick={handleCopyCode}>
                {copiedCode ? 'Copied!' : 'Copy code'}
              </Button>
            </div>
          )}
        </div>
      </section>

      {error && <AuthMessage isError message={error} />}
    </div>
  );
};
