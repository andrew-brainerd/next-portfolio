'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { inviteByEmail, removeMember, revokeInvite } from '@/api/oishii';
import { AuthField } from '@/components/auth/AuthField';
import { AuthMessage } from '@/components/auth/AuthButtons';
import { UserAvatar } from '@/components/UserAvatar';
import { Button, IconButton, PanelSection, TrashIcon } from '@/components/oishii/OishiiUI';
import { OISHII_ROUTE } from '@/constants/routes';
import type { PantryDetail } from '@/types/oishii';

interface MembersPanelProps {
  pantry: PantryDetail;
  currentUserId: string;
  isOwner: boolean;
  onChanged: () => void | Promise<void>;
}

export const MembersPanel = ({ pantry, currentUserId, isOwner, onChanged }: MembersPanelProps) => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [inviting, setInviting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteNotice, setInviteNotice] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  const handleInvite = async () => {
    const trimmed = email.trim();
    if (!trimmed) return;
    setInviting(true);
    setInviteError(null);
    setInviteNotice(null);
    try {
      const result = await inviteByEmail(pantry.id, trimmed);
      if (!result.ok) {
        setInviteError(result.message);
        return;
      }
      setEmail('');
      setInviteNotice(`Invite sent to ${trimmed}.`);
      await onChanged();
    } catch (err) {
      console.error(err);
      setInviteError('Could not send invite. Please try again.');
    } finally {
      setInviting(false);
    }
  };

  const handleRevoke = async (inviteId: string) => {
    setPendingAction(inviteId);
    setActionError('');
    try {
      await revokeInvite(pantry.id, inviteId);
      await onChanged();
    } catch (err) {
      console.error(err);
      setActionError('Couldn’t revoke that invite. Try again.');
    } finally {
      setPendingAction(null);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    const member = pantry.members.find(m => m.userId === userId);
    if (!window.confirm(`Remove ${member?.displayName ?? 'this member'} from the pantry?`)) return;
    setPendingAction(userId);
    setActionError('');
    try {
      await removeMember(pantry.id, userId);
      await onChanged();
    } catch (err) {
      console.error(err);
      setActionError('Couldn’t remove them. Try again.');
    } finally {
      setPendingAction(null);
    }
  };

  const handleLeave = async () => {
    if (!window.confirm('Leave this pantry? You will lose access to it.')) return;
    setPendingAction(currentUserId);
    setActionError('');
    try {
      await removeMember(pantry.id, currentUserId);
      router.push(OISHII_ROUTE);
      router.refresh();
    } catch (err) {
      console.error(err);
      setActionError('Couldn’t leave the pantry. Try again.');
      setPendingAction(null);
    }
  };

  return (
    <div>
      <AuthMessage isError message={actionError} />
      <PanelSection title={`${pantry.members.length} ${pantry.members.length === 1 ? 'member' : 'members'}`}>
        <ul className="m-0 list-none space-y-1 p-0">
          {pantry.members.map(member => {
            const isSelf = member.userId === currentUserId;
            return (
              <li key={member.userId} className="flex items-center gap-3 py-1.5">
                <UserAvatar
                  photoURL={member.photoURL}
                  displayName={member.displayName}
                  email={member.email}
                  size={36}
                />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2">
                    <span className="truncate font-medium text-fg">{member.displayName}</span>
                    {member.isOwner && (
                      <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-xs text-link">Owner</span>
                    )}
                    {isSelf && <span className="shrink-0 text-xs text-subtle">you</span>}
                  </p>
                  <p className="truncate text-xs text-muted">{member.email}</p>
                </div>
                {isOwner && !member.isOwner && (
                  <IconButton
                    label={`Remove ${member.displayName}`}
                    onClick={() => handleRemoveMember(member.userId)}
                    disabled={pendingAction === member.userId}
                  >
                    <TrashIcon />
                  </IconButton>
                )}
                {!isOwner && isSelf && (
                  <Button variant="ghost" onClick={handleLeave} disabled={pendingAction === currentUserId}>
                    Leave
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </PanelSection>

      {isOwner && (
        <PanelSection title="Invite someone" description="They’ll get an email with a link to join this pantry.">
          <form
            className="flex flex-col gap-3"
            onSubmit={e => {
              e.preventDefault();
              handleInvite();
            }}
          >
            <AuthField
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              disabled={inviting}
            />
            <div>
              <Button type="submit" disabled={inviting || !email.trim()}>
                {inviting ? 'Sending…' : 'Send invite'}
              </Button>
            </div>
            <AuthMessage isError message={inviteError ?? ''} />
            <AuthMessage isError={false} message={inviteNotice ?? ''} />
          </form>

          {pantry.pendingInvites.length > 0 && (
            <div className="mt-5">
              <h4 className="mb-1 text-sm font-medium text-muted">Waiting to join</h4>
              <ul className="m-0 list-none p-0">
                {pantry.pendingInvites.map(invite => (
                  <li key={invite.id} className="flex items-center justify-between gap-3 py-1">
                    <span className="truncate text-sm text-fg">{invite.email}</span>
                    <Button
                      variant="ghost"
                      onClick={() => handleRevoke(invite.id)}
                      disabled={pendingAction === invite.id}
                    >
                      Revoke
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </PanelSection>
      )}
    </div>
  );
};
