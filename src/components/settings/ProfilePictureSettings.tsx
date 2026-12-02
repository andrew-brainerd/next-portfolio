'use client';

import { useRef, useState } from 'react';

import { useProfilePicture } from 'hooks/useProfilePicture';
import { Button } from 'components/Button';
import { UserAvatar } from 'components/UserAvatar';
import { AvatarCropDialog } from 'components/settings/AvatarCropDialog';

export const ProfilePictureSettings = () => {
  const { user, ready, photoURL, busy, error, upload, remove } = useProfilePicture();
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // The Account section's DisplayNameSettings already renders the signed-out
  // prompt, so stay quiet here when there's no user.
  if (!ready || !user) return null;

  const handlePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setPendingFile(file);
    e.target.value = ''; // allow re-picking the same file later
  };

  const handleCropped = async (blob: Blob) => {
    await upload(blob);
    setPendingFile(null);
  };

  return (
    <div className="mb-6 flex items-center gap-4">
      <UserAvatar
        photoURL={photoURL}
        displayName={user.displayName}
        email={user.email}
        size={64}
      />
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => inputRef.current?.click()} disabled={busy}>
            {busy ? 'Working…' : photoURL ? 'Change picture' : 'Upload picture'}
          </Button>
          {photoURL && (
            <Button variant="ghost" onClick={remove} disabled={busy}>
              Remove
            </Button>
          )}
        </div>
        <p className="text-sm text-subtle">JPG or PNG. Square works best.</p>
        {error && <p className="text-sm text-danger">{error}</p>}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handlePick}
      />

      {pendingFile && (
        <AvatarCropDialog
          file={pendingFile}
          onCancel={() => setPendingFile(null)}
          onCropped={handleCropped}
        />
      )}
    </div>
  );
};
