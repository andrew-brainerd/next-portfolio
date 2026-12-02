'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

import {
  addFrisbeeGolfPlayer,
  getFrisbeeGolfFamily,
  getFrisbeeGolfRound,
  removeFrisbeeGolfPlayer,
  setFrisbeeGolfGamemaster,
  startFrisbeeGolfRound,
  updateFrisbeeGolfHoles,
  updateFrisbeeGolfRoundName
} from '@/api/scorebook';
import { useFrisbeeGolfRoundSync } from '@/hooks/useFrisbeeGolfRoundSync';
import { SCOREBOOK_FRISBEE_GOLF_ROUTE } from 'constants/routes';
import { AuthMessage } from '@/components/auth/AuthButtons';
import { Button } from '@/components/Button';
import { IconButton, TrashIcon } from '@/components/oishii/OishiiUI';
import { FIELD_CLASS, SECTION_TITLE_CLASS } from '@/components/scorebook/ScorebookUI';
import { NumberInput } from '@/components/scorebook/NumberInput';
import { PlayerAvatar } from '@/components/scorebook/PlayerAvatar';
import type { FrisbeeGolfFamilyMember, FrisbeeGolfRound } from '@/types/scorebook';

interface RoundSetupProps {
  initialRound: FrisbeeGolfRound;
}

export const RoundSetup = ({ initialRound }: RoundSetupProps) => {
  const router = useRouter();
  const [round, setRound] = useState(initialRound);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const [nameDraft, setNameDraft] = useState(round.name);
  const nameDirty = nameDraft.trim() !== round.name;

  const [parDrafts, setParDrafts] = useState<Record<number, number>>(() =>
    Object.fromEntries(round.holes.map(h => [h.number, h.par]))
  );
  const parDirty = useMemo(() => round.holes.some(h => parDrafts[h.number] !== h.par), [round.holes, parDrafts]);

  const [inviteUrl, setInviteUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const [family, setFamily] = useState<FrisbeeGolfFamilyMember[]>([]);

  useEffect(() => {
    getFrisbeeGolfFamily()
      .then(setFamily)
      .catch(() => setFamily([]));
  }, []);

  // Family members not already in the round (the owner is already a player).
  const availableFamily = useMemo(
    () => family.filter(member => !round.players.some(p => p.userId === member.userId)),
    [family, round.players]
  );

  // The gamemaster may be the owner (even when they aren't playing) or any user player.
  const userPlayers = round.players.filter(p => p.kind === 'user' && p.userId);
  const gamemasterChoices = userPlayers.some(p => p.userId === round.ownerUserId)
    ? userPlayers
    : [{ id: 'owner', kind: 'user' as const, userId: round.ownerUserId, displayName: 'You' }, ...userPlayers];

  useEffect(() => {
    // Prefer the short link; fall back to the full join URL for legacy rounds with no join code.
    const path = round.joinCode
      ? `/j/${round.joinCode}`
      : `${SCOREBOOK_FRISBEE_GOLF_ROUTE}/${round.id}/join`;
    setInviteUrl(`${window.location.origin}${path}`);
  }, [round.id, round.joinCode]);

  // Live-refresh the roster as people join via the invite link.
  useFrisbeeGolfRoundSync(initialRound.id, setRound);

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

  const runAction = async (action: () => Promise<FrisbeeGolfRound | undefined>) => {
    setPending(true);
    setError(null);
    try {
      const updated = await action();
      if (updated) setRound(updated);
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please try again.');
    } finally {
      setPending(false);
    }
  };

  const handleSaveName = () => runAction(() => updateFrisbeeGolfRoundName(round.id, nameDraft.trim()));

  const handleSavePars = () => {
    const nextHoles = round.holes.map(h => ({ ...h, par: Math.max(1, parDrafts[h.number] || h.par) }));
    return runAction(() => updateFrisbeeGolfHoles(round.id, nextHoles));
  };

  const handleRemovePlayer = async (playerId: string) => {
    setPending(true);
    setError(null);
    try {
      await removeFrisbeeGolfPlayer(round.id, playerId);
      setRound(r => ({
        ...r,
        players: r.players.filter(p => p.id !== playerId)
      }));
    } catch (err) {
      console.error(err);
      setError('Could not remove player');
    } finally {
      setPending(false);
    }
  };

  const handleSetGamemaster = (userId: string) => runAction(() => setFrisbeeGolfGamemaster(round.id, userId));

  const handleAddFamily = (userId: string) => {
    const member = family.find(m => m.userId === userId);
    if (!member) return;
    return runAction(() =>
      addFrisbeeGolfPlayer(round.id, { kind: 'user', userId: member.userId, displayName: member.displayName })
    );
  };

  const handleStart = async () => {
    setPending(true);
    setError(null);
    try {
      const started = await startFrisbeeGolfRound(round.id);
      setRound(started);
      router.refresh();
    } catch (err) {
      console.error(err);
      setError('Could not start round');
      setPending(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-8 rounded-xl border border-line bg-surface p-4 text-fg sm:p-6">
      <section>
        <h2 className={SECTION_TITLE_CLASS}>Name</h2>
        <div className="flex items-center gap-2">
          <input
            value={nameDraft}
            onChange={e => setNameDraft(e.target.value)}
            aria-label="Round name"
            disabled={pending}
            className={FIELD_CLASS}
          />
          <Button variant="secondary" disabled={!nameDirty || pending} onClick={handleSaveName}>
            Save
          </Button>
        </div>
      </section>

      <section>
        <h2 className={SECTION_TITLE_CLASS}>Holes</h2>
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
        <h2 className={SECTION_TITLE_CLASS}>Players</h2>
        <ul className="m-0 mb-4 list-none space-y-2 p-0">
          {round.players.map(player => {
            const isOwner = player.userId === round.ownerUserId;
            return (
              <li
                key={player.id}
                className="flex items-center justify-between rounded-lg border border-line bg-surface-raised p-2"
              >
                <div className="flex items-center gap-2">
                  <PlayerAvatar
                    userId={player.userId}
                    displayName={player.displayName}
                    photoURL={player.photoURL}
                    color={player.color}
                  />
                  <span className="text-fg">{player.displayName}</span>
                  <span className="text-xs text-subtle ml-2">{isOwner ? 'owner' : player.kind}</span>
                </div>
                {!isOwner && (
                  <IconButton
                    label={`Remove ${player.displayName}`}
                    onClick={() => handleRemovePlayer(player.id)}
                    disabled={pending}
                  >
                    <TrashIcon />
                  </IconButton>
                )}
              </li>
            );
          })}
        </ul>

        <div className="space-y-4">
          {availableFamily.length > 0 && (
            <div className="rounded-lg border border-line bg-surface-raised p-3">
              <h3 className="mb-1 font-semibold text-fg">Add family</h3>
              <p className="text-xs text-subtle mb-2">
                Family members can be added directly — no invite link needed.
              </p>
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

          <div className="rounded-lg border border-line bg-surface-raised p-3">
            <h3 className="mb-1 font-semibold text-fg">Invite with a link</h3>
            <p className="text-xs text-subtle mb-2">
              Anyone with this link can sign in and join the round before it starts.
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
        </div>
      </section>

      <section>
        <h2 className={SECTION_TITLE_CLASS}>Gamemaster</h2>
        <p className="text-sm text-subtle mb-2">
          The gamemaster runs the round live — controlling the current hole and entering scores. Defaults to you.
        </p>
        <select
          value={round.gamemasterUserId ?? round.ownerUserId}
          onChange={e => handleSetGamemaster(e.target.value)}
          disabled={pending}
          aria-label="Gamemaster"
          className={`${FIELD_CLASS} max-w-xs`}
        >
          {gamemasterChoices.map(p => (
            <option key={p.userId} value={p.userId}>
              {p.displayName}
              {p.userId === round.ownerUserId ? ' (owner)' : ''}
            </option>
          ))}
        </select>
      </section>

      {error && <AuthMessage isError message={error} />}

      <div className="flex gap-2">
        <Button
          onClick={handleStart}
          disabled={pending || round.players.length === 0}
        >
          {pending ? 'Working…' : 'Start round'}
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            router.push(SCOREBOOK_FRISBEE_GOLF_ROUTE);
            router.refresh();
          }}
          disabled={pending}
        >
          Back to rounds
        </Button>
      </div>
    </div>
  );
};
