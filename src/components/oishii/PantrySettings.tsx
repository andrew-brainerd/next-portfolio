'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { deletePantry, renamePantry, transferOwnership } from '@/api/oishii';
import { AuthField } from '@/components/auth/AuthField';
import { AuthMessage } from '@/components/auth/AuthButtons';
import { Button, PanelSection } from '@/components/oishii/OishiiUI';
import { OISHII_ROUTE } from '@/constants/routes';
import type { PantryDetail } from '@/types/oishii';

interface PantrySettingsProps {
  pantry: PantryDetail;
  onChanged: () => void | Promise<void>;
}

export const PantrySettings = ({ pantry, onChanged }: PantrySettingsProps) => {
  const router = useRouter();
  const [nameDraft, setNameDraft] = useState(pantry.name);
  const [transferTo, setTransferTo] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nameDirty = nameDraft.trim() !== pantry.name && nameDraft.trim().length > 0;
  const otherMembers = pantry.members.filter(member => member.userId !== pantry.ownerUserId);

  const handleRename = async () => {
    setPending(true);
    setError(null);
    try {
      await renamePantry(pantry.id, nameDraft.trim());
      await onChanged();
    } catch (err) {
      console.error(err);
      setError('Could not rename the pantry.');
    } finally {
      setPending(false);
    }
  };

  const handleTransfer = async () => {
    const target = pantry.members.find(member => member.userId === transferTo);
    if (!target) return;
    if (!window.confirm(`Make ${target.displayName} the owner? You will remain a member.`)) return;
    setPending(true);
    setError(null);
    try {
      await transferOwnership(pantry.id, transferTo);
      setTransferTo('');
      await onChanged();
      router.refresh();
    } catch (err) {
      console.error(err);
      setError('Could not transfer ownership.');
    } finally {
      setPending(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete “${pantry.name}”? This permanently removes it for everyone.`)) return;
    setPending(true);
    setError(null);
    try {
      await deletePantry(pantry.id);
      router.push(OISHII_ROUTE);
      router.refresh();
    } catch (err) {
      console.error(err);
      setError('Could not delete the pantry.');
      setPending(false);
    }
  };

  return (
    <div>
      <PanelSection title="Name">
        <form
          className="flex flex-col gap-3"
          onSubmit={e => {
            e.preventDefault();
            if (nameDirty) handleRename();
          }}
        >
          <AuthField
            label="Pantry name"
            value={nameDraft}
            onChange={e => setNameDraft(e.target.value)}
            autoCapitalize="words"
            disabled={pending}
          />
          <div>
            <Button type="submit" variant="secondary" disabled={!nameDirty || pending}>
              Save name
            </Button>
          </div>
        </form>
      </PanelSection>

      <PanelSection title="Owner" description="The owner can invite and remove members, rename and delete the pantry.">
        {otherMembers.length === 0 ? (
          <p className="text-sm text-subtle">Invite someone first to hand the pantry over.</p>
        ) : (
          <div className="flex flex-col gap-3">
            <select
              value={transferTo}
              onChange={e => setTransferTo(e.target.value)}
              disabled={pending}
              aria-label="New owner"
              className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-fg focus:border-link focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-60"
            >
              <option value="" disabled>
                Choose a member…
              </option>
              {otherMembers.map(member => (
                <option key={member.userId} value={member.userId}>
                  {member.displayName}
                </option>
              ))}
            </select>
            <div>
              <Button variant="secondary" onClick={handleTransfer} disabled={pending || !transferTo}>
                Make owner
              </Button>
            </div>
          </div>
        )}
      </PanelSection>

      <PanelSection title="Delete pantry" description="Removes every item and member, for everyone. This can’t be undone.">
        <Button variant="danger" onClick={handleDelete} disabled={pending}>
          Delete pantry
        </Button>
      </PanelSection>

      <AuthMessage isError message={error ?? ''} />
    </div>
  );
};
