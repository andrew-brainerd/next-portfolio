'use client';

import { useEffect, useState } from 'react';

import { AuthField } from '@/components/auth/AuthField';
import { AuthMessage, PrimaryButton } from '@/components/auth/AuthButtons';
import { UserAvatar } from '@/components/UserAvatar';
import {
  getGroupMembers,
  getPendingInvites,
  removeGroupMember,
  revokeGroupInvite,
  sendGroupInvite
} from '@/api/keiken';
import type { ExperienceGroup, GroupMember, PendingInvite } from '@/types/keiken';

interface MembersSectionProps {
  group: ExperienceGroup;
  uid: string | undefined;
  onLeft: () => void;
}

type Channel = 'email' | 'sms';

const CopyLinkButton = ({ link }: { link: string }) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="cursor-pointer text-xs font-medium text-link hover:underline"
    >
      {copied ? 'Copied' : 'Copy link'}
    </button>
  );
};

// Who shares the group, plus invites by email or text (keiken spec FR-12). Only the creator invites and removes.
export const MembersSection = ({ group, uid, onLeft }: MembersSectionProps) => {
  const isCreator = group.createdBy === uid;
  const [members, setMembers] = useState<GroupMember[] | null>(null);
  const [invites, setInvites] = useState<PendingInvite[]>([]);
  const [channel, setChannel] = useState<Channel>('email');
  const [destination, setDestination] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ message: string; isError: boolean }>({ message: '', isError: false });
  const [confirmLeave, setConfirmLeave] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      getGroupMembers(group.experienceGroupId),
      isCreator ? getPendingInvites(group.experienceGroupId) : Promise.resolve([])
    ]).then(([memberList, inviteList]) => {
      if (!active) return;
      setMembers(memberList ?? []);
      setInvites(inviteList ?? []);
    });
    return () => {
      active = false;
    };
  }, [group.experienceGroupId, isCreator]);

  const send = async () => {
    setSending(true);
    setNotice({ message: '', isError: false });
    const value = destination.trim();
    const result = await sendGroupInvite(
      group.experienceGroupId,
      channel === 'email' ? { email: value } : { phone: value }
    );
    setSending(false);
    if (!result.ok) {
      setNotice({ message: result.message, isError: true });
      return;
    }
    setDestination('');
    setNotice({
      message: `Invite sent to ${result.data.sentTo}. The link works once and expires in 14 days.`,
      isError: false
    });
    setInvites(list => [result.data, ...list.filter(invite => invite.inviteId !== result.data.inviteId)]);
  };

  const revoke = async (inviteId: string) => {
    const result = await revokeGroupInvite(group.experienceGroupId, inviteId);
    if (result.ok) setInvites(list => list.filter(invite => invite.inviteId !== inviteId));
  };

  const remove = async (memberUid: string) => {
    const result = await removeGroupMember(group.experienceGroupId, memberUid);
    if (!result.ok) {
      setNotice({ message: result.message, isError: true });
      return;
    }
    if (memberUid === uid) onLeft();
    else setMembers(list => list?.filter(member => member.uid !== memberUid) ?? null);
  };

  return (
    <section className="flex flex-col gap-4">
      <h3 className="font-oswald text-lg text-fg">Shared with</h3>

      {members === null ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {members.map(member => (
            <li key={member.uid} className="flex items-center gap-3">
              <UserAvatar photoURL={member.photoURL} displayName={member.name} size={32} />
              <span className="flex-1 truncate text-sm text-fg">
                {member.name}
                {member.uid === uid && <span className="text-muted"> (you)</span>}
              </span>
              {member.isCreator ? (
                <span className="text-xs text-subtle">Creator</span>
              ) : (
                isCreator && (
                  <button
                    type="button"
                    onClick={() => remove(member.uid)}
                    className="cursor-pointer text-xs text-danger hover:underline"
                  >
                    Remove
                  </button>
                )
              )}
            </li>
          ))}
        </ul>
      )}

      {isCreator && (
        <form
          className="flex flex-col gap-3 rounded-xl border border-line bg-canvas p-4"
          onSubmit={e => {
            e.preventDefault();
            send();
          }}
        >
          <p className="text-sm font-medium text-fg">Invite someone</p>
          <div
            role="radiogroup"
            aria-label="Send by"
            className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-surface p-1"
          >
            {(['email', 'sms'] as const).map(option => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={channel === option}
                onClick={() => {
                  setChannel(option);
                  setDestination('');
                }}
                className={`cursor-pointer rounded-md py-1 text-sm transition-colors ${
                  channel === option ? 'bg-accent-soft font-medium text-link' : 'text-muted hover:text-fg'
                }`}
              >
                {option === 'email' ? 'Email' : 'Text message'}
              </button>
            ))}
          </div>
          <AuthField
            label={channel === 'email' ? 'Email address' : 'Mobile number (US)'}
            type={channel === 'email' ? 'email' : 'tel'}
            autoComplete={channel === 'email' ? 'email' : 'tel'}
            value={destination}
            onChange={e => setDestination(e.target.value)}
            placeholder={channel === 'email' ? 'name@example.com' : '(734) 555-0100'}
            required
          />
          <PrimaryButton disabled={sending || !destination.trim()}>
            {sending ? 'Sending…' : 'Send invite'}
          </PrimaryButton>
          <AuthMessage {...notice} />
        </form>
      )}

      {isCreator && invites.length > 0 && (
        <div>
          <p className="mb-2 text-xs uppercase tracking-wide text-subtle">Pending invites</p>
          <ul className="flex flex-col gap-2">
            {invites.map(invite => (
              <li key={invite.inviteId} className="flex items-center gap-3 text-sm">
                <span className="flex-1 truncate text-fg">{invite.sentTo}</span>
                <CopyLinkButton link={invite.link} />
                <button
                  type="button"
                  onClick={() => revoke(invite.inviteId)}
                  className="cursor-pointer text-xs text-muted hover:text-danger"
                >
                  Cancel
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!isCreator && uid && (
        <div>
          {confirmLeave ? (
            <div className="flex flex-wrap items-center gap-2">
              <p className="w-full text-sm text-fg">Leave {group.name}? You’ll need a new invite to come back.</p>
              <button
                type="button"
                onClick={() => remove(uid)}
                className="cursor-pointer rounded-lg border border-danger px-3 py-1.5 text-sm text-danger hover:bg-danger/10"
              >
                Leave group
              </button>
              <button
                type="button"
                onClick={() => setConfirmLeave(false)}
                className="cursor-pointer rounded-lg border border-line px-3 py-1.5 text-sm text-fg hover:border-fg/40"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmLeave(true)}
              className="cursor-pointer text-sm text-danger hover:underline"
            >
              Leave this group
            </button>
          )}
          {!isCreator && notice.isError && <p className="mt-2 text-sm text-danger">{notice.message}</p>}
        </div>
      )}
    </section>
  );
};
