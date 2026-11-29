'use client';

import { useState } from 'react';

import { AuthField } from '@/components/auth/AuthField';
import { AuthMessage, PrimaryButton } from '@/components/auth/AuthButtons';
import { CategoryEditor } from '@/components/keiken/Chips';
import { createExperienceGroup, deleteExperienceGroup, updateExperienceGroup } from '@/api/keiken';
import type { ExperienceGroup } from '@/types/keiken';
import { DEFAULT_CATEGORIES } from '@/utils/keiken';

interface GroupFormProps {
  group?: ExperienceGroup;
  canDelete?: boolean;
  onSaved: (group: ExperienceGroup) => void;
  onDeleted?: () => void;
}

const errorText = (error: unknown, fallback: string) => (error instanceof Error ? error.message : fallback);

// Create a group, or edit one (name, description, categories, delete)
export const GroupForm = ({ group, canDelete = false, onSaved, onDeleted }: GroupFormProps) => {
  const [name, setName] = useState(group?.name ?? '');
  const [description, setDescription] = useState(group?.description ?? '');
  const [categories, setCategories] = useState<string[]>(group?.categories ?? DEFAULT_CATEGORIES);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const save = async () => {
    setBusy(true);
    setError('');
    try {
      const data = { name: name.trim(), description: description.trim(), categories };
      onSaved(group ? await updateExperienceGroup(group.experienceGroupId, data) : await createExperienceGroup(data));
    } catch (e) {
      setError(errorText(e, 'Couldn’t save the group.'));
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!group) return;
    setBusy(true);
    try {
      await deleteExperienceGroup(group.experienceGroupId);
      onDeleted?.();
    } catch (e) {
      setError(errorText(e, 'Couldn’t delete the group.'));
      setBusy(false);
    }
  };

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={e => {
        e.preventDefault();
        save();
      }}
    >
      <AuthField
        label="Name"
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="Date nights, Japan 2027…"
        maxLength={80}
        required
        autoFocus={!group}
      />
      <AuthField
        label="Description"
        value={description}
        onChange={e => setDescription(e.target.value)}
        placeholder="Optional"
        maxLength={500}
      />
      <CategoryEditor label="Categories" categories={categories} onChange={setCategories} />
      <PrimaryButton disabled={busy || !name.trim()}>{group ? 'Save changes' : 'Create group'}</PrimaryButton>
      <AuthMessage message={error} isError />

      {group && canDelete && (
        <div className="mt-4 border-t border-line pt-5">
          {confirmingDelete ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-fg">
                Delete <strong>{group.name}</strong> and everything in it? This can’t be undone.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={remove}
                  disabled={busy}
                  className="cursor-pointer rounded-lg border border-danger px-3 py-1.5 text-sm text-danger hover:bg-danger/10 disabled:opacity-50"
                >
                  Delete group
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="cursor-pointer rounded-lg border border-line px-3 py-1.5 text-sm text-fg hover:border-fg/40"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="cursor-pointer text-sm text-danger hover:underline"
            >
              Delete this group
            </button>
          )}
        </div>
      )}
    </form>
  );
};
