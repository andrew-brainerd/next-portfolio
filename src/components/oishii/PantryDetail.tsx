'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { getPantry } from '@/api/oishii';
import { AuthMessage } from '@/components/auth/AuthButtons';
import { SettingsIcon } from '@/components/icons/SettingsIcon';
import { SidePanel } from '@/components/SidePanel';
import { UserAvatar } from '@/components/UserAvatar';
import { AddItemForm } from '@/components/oishii/AddItemForm';
import { ItemGrid } from '@/components/oishii/ItemGrid';
import { MembersPanel } from '@/components/oishii/MembersPanel';
import { Button, IconButton, JarIcon, PlusIcon, UsersIcon } from '@/components/oishii/OishiiUI';
import { PantrySettings } from '@/components/oishii/PantrySettings';
import { RecipeIdeasPanel } from '@/components/oishii/RecipeIdeasPanel';
import { ScanButton } from '@/components/oishii/ScanButton';
import { PANTRY_UPDATED_EVENT, pantryChannelName } from '@/constants/oishii';
import type { AuthResponse } from '@/types/firebase';
import type { PantryDetail as PantryDetailType } from '@/types/oishii';
import { pantryCategories } from '@/utils/oishii';
import { getChannel, leaveChannel } from '@/utils/pusher';

interface PantryDetailProps {
  initialPantry: PantryDetailType;
  currentUserId: string;
  gmailConnected: boolean;
}

type Panel = 'add' | 'members' | 'settings';

const PANEL_TITLE: Record<Panel, string> = {
  add: 'Add items',
  members: 'Members',
  settings: 'Pantry settings'
};

const MAX_AVATARS = 4;

export const PantryDetail = ({ initialPantry, currentUserId, gmailConnected }: PantryDetailProps) => {
  const [pantry, setPantry] = useState(initialPantry);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [scanResult, setScanResult] = useState<AuthResponse>({ isError: false, message: '' });

  const isOwner = currentUserId === pantry.ownerUserId;
  const categories = useMemo(() => pantryCategories(pantry.items), [pantry.items]);
  const closePanel = useCallback(() => setPanel(null), []);

  // Every mutation re-reads the whole detail so members/items/invites stay in sync.
  const refresh = useCallback(async () => {
    const fresh = await getPantry(pantry.id);
    if (fresh) setPantry(fresh);
  }, [pantry.id]);

  const handleScanned = async (result: AuthResponse) => {
    setScanResult(result);
    if (!result.isError) await refresh();
  };

  // Realtime: any member's change pings the pantry channel (O-E-1)
  useEffect(() => {
    const channelName = pantryChannelName(pantry.id);
    const channel = getChannel(channelName);
    const onUpdate = () => {
      refresh();
    };
    channel.bind(PANTRY_UPDATED_EVENT, onUpdate);
    return () => {
      channel.unbind(PANTRY_UPDATED_EVENT, onUpdate);
      leaveChannel(channelName);
    };
  }, [pantry.id, refresh]);

  const itemCount = pantry.items.length;
  const addButton = (
    <Button onClick={() => setPanel('add')}>
      <PlusIcon />
      Add items
    </Button>
  );
  const scanButton = <ScanButton pantryId={pantry.id} gmailConnected={gmailConnected} onScanned={handleScanned} />;

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-3xl font-bold text-fg sm:text-4xl">{pantry.name}</h1>
          <button
            type="button"
            onClick={() => setPanel('members')}
            className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-muted hover:text-fg"
          >
            <span className="flex">
              {pantry.members.slice(0, MAX_AVATARS).map(member => (
                <UserAvatar
                  key={member.userId}
                  photoURL={member.photoURL}
                  displayName={member.displayName}
                  email={member.email}
                  size={24}
                  className="-ml-1.5 ring-2 ring-canvas first:ml-0"
                />
              ))}
            </span>
            {itemCount} {itemCount === 1 ? 'item' : 'items'} · {pantry.members.length}{' '}
            {pantry.members.length === 1 ? 'member' : 'members'}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {itemCount > 0 && (
            <>
              {scanButton}
              {addButton}
            </>
          )}
          <IconButton label="Members" onClick={() => setPanel('members')} className="h-9 w-9">
            <UsersIcon className="h-5 w-5" />
          </IconButton>
          {isOwner && (
            <IconButton label="Pantry settings" onClick={() => setPanel('settings')} className="h-9 w-9">
              <SettingsIcon className="h-5 w-5" />
            </IconButton>
          )}
        </div>
      </header>

      {scanResult.message && (
        <div className="mt-4">
          <AuthMessage {...scanResult} />
        </div>
      )}

      {itemCount === 0 ? (
        <section className="mt-8 rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-link">
            <JarIcon className="h-7 w-7" />
          </span>
          <h2 className="mt-4 font-oswald text-2xl text-fg">This pantry is empty</h2>
          <p className="mx-auto mt-2 mb-6 max-w-md text-muted">
            Add what’s in your kitchen, or pull it in from your Instacart receipts. Recipe ideas show up once there’s
            something to cook with.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {addButton}
            {scanButton}
          </div>
        </section>
      ) : (
        <>
          <div className="mt-8">
            <ItemGrid pantry={pantry} onChanged={refresh} />
          </div>
          <section className="mt-12 border-t border-line pt-8">
            <h2 className="mb-1 font-oswald text-2xl text-fg">Recipe ideas</h2>
            <p className="mb-4 text-sm text-muted">Recipes that use what’s here, filtered by who’s eating.</p>
            <RecipeIdeasPanel pantry={pantry} />
          </section>
        </>
      )}

      <SidePanel open={panel !== null} title={panel ? PANEL_TITLE[panel] : ''} onClose={closePanel}>
        {panel === 'add' && <AddItemForm pantryId={pantry.id} categories={categories} onAdded={refresh} />}
        {panel === 'members' && (
          <MembersPanel pantry={pantry} currentUserId={currentUserId} isOwner={isOwner} onChanged={refresh} />
        )}
        {panel === 'settings' && isOwner && <PantrySettings pantry={pantry} onChanged={refresh} />}
      </SidePanel>
    </div>
  );
};
