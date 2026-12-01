'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { createPantry } from '@/api/oishii';
import { AuthField } from '@/components/auth/AuthField';
import { AuthMessage } from '@/components/auth/AuthButtons';
import { SettingsIcon } from '@/components/icons/SettingsIcon';
import { SidePanel } from '@/components/SidePanel';
import { DietaryPreferences } from '@/components/oishii/DietaryPreferences';
import { GmailConnectCard, gmailConnectUrl } from '@/components/oishii/GmailConnectCard';
import { Button, ButtonLink, IconButton, JarIcon, PanelSection, PlusIcon, ReceiptIcon } from '@/components/oishii/OishiiUI';
import { OISHII_ROUTE } from '@/constants/routes';
import type { DietaryPreferences as DietaryPreferencesType, Pantry } from '@/types/oishii';

interface OishiiHomeProps {
  pantries: Pantry[];
  gmailConnected: boolean;
  preferences: DietaryPreferencesType;
  notice: 'connected' | 'error' | null;
}

interface CreatePantryFormProps {
  autoFocus?: boolean;
  onCancel?: () => void;
}

const CreatePantryForm = ({ autoFocus, onCancel }: CreatePantryFormProps) => {
  const router = useRouter();
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setSubmitting(true);
    setError('');
    try {
      const pantry = await createPantry(trimmed);
      router.push(`${OISHII_ROUTE}/${pantry.id}`);
    } catch (err) {
      console.error(err);
      setError('Could not create the pantry. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <form
      className="flex flex-col gap-3 text-left"
      onSubmit={e => {
        e.preventDefault();
        handleCreate();
      }}
    >
      <AuthField
        label="Pantry name"
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="e.g. Home kitchen"
        autoCapitalize="words"
        disabled={submitting}
        autoFocus={autoFocus}
      />
      <div className="flex gap-2">
        <Button type="submit" disabled={submitting || !name.trim()}>
          {submitting ? 'Creating…' : 'Create pantry'}
        </Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
      </div>
      <AuthMessage isError message={error} />
    </form>
  );
};

const STEPS = [
  { title: 'Make a pantry', body: 'One per kitchen. Invite the people you cook with.' },
  { title: 'Fill it', body: 'Add what you have, or scan Instacart receipts from Gmail.' },
  { title: 'Get recipe ideas', body: 'Recipes that use what’s on hand, minus everyone’s no-gos.' }
];

const FirstRun = () => (
  <section className="mt-8 grid gap-8 rounded-2xl border border-line bg-surface p-6 sm:p-8 md:grid-cols-[1fr_minmax(0,20rem)]">
    <div>
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-link">
        <JarIcon className="h-7 w-7" />
      </span>
      <h2 className="mt-4 font-oswald text-3xl text-fg">Start your first pantry</h2>
      <ol className="m-0 mt-5 list-none space-y-4 p-0">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-raised text-xs font-semibold text-muted">
              {i + 1}
            </span>
            <div>
              <p className="font-medium text-fg">{step.title}</p>
              <p className="text-sm text-muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
    <div className="self-center rounded-xl border border-line bg-canvas p-5">
      <CreatePantryForm autoFocus />
    </div>
  </section>
);

interface PantryCardProps {
  pantry: Pantry;
}

const PantryCard = ({ pantry }: PantryCardProps) => {
  const members = pantry.memberUserIds.length;
  return (
    <Link
      href={`${OISHII_ROUTE}/${pantry.id}`}
      className="group flex h-full items-start gap-4 rounded-xl border border-line bg-surface p-5 transition-colors hover:border-link/60 hover:bg-surface-raised focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-link">
        <JarIcon />
      </span>
      <div className="min-w-0">
        <h2 className="truncate font-oswald text-xl leading-tight text-fg group-hover:text-link">{pantry.name}</h2>
        <p className="mt-1 text-sm text-muted">
          {members === 1 ? 'Just you' : `${members} members`} · updated{' '}
          {new Date(pantry.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </p>
      </div>
    </Link>
  );
};

export const OishiiHome = ({ pantries, gmailConnected, preferences, notice }: OishiiHomeProps) => {
  const [settingsOpen, setSettingsOpen] = useState(notice !== null);
  const [creating, setCreating] = useState(false);
  const hasPantries = pantries.length > 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-fg sm:text-4xl">Oishii</h1>
          <p className="mt-1 text-muted">Shared pantries and recipe ideas for the people you cook with.</p>
        </div>
        <div className="flex items-center gap-2">
          {hasPantries && !creating && (
            <Button onClick={() => setCreating(true)}>
              <PlusIcon />
              New pantry
            </Button>
          )}
          <IconButton label="Oishii settings" onClick={() => setSettingsOpen(true)} className="h-9 w-9">
            <SettingsIcon className="h-5 w-5" />
          </IconButton>
        </div>
      </header>

      {hasPantries && !gmailConnected && (
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3">
          <ReceiptIcon className="h-5 w-5 shrink-0 text-link" />
          <p className="min-w-0 flex-1 text-sm text-fg">
            Connect Gmail to scan Instacart receipts into your pantries.
          </p>
          <ButtonLink href={gmailConnectUrl()} variant="secondary" className="py-1.5">
            Connect Gmail
          </ButtonLink>
        </div>
      )}

      {creating && (
        <div className="mt-6 max-w-md rounded-xl border border-line bg-surface p-5">
          <CreatePantryForm autoFocus onCancel={() => setCreating(false)} />
        </div>
      )}

      {hasPantries ? (
        <ul className="m-0 mt-8 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {pantries.map(pantry => (
            <li key={pantry.id}>
              <PantryCard pantry={pantry} />
            </li>
          ))}
        </ul>
      ) : (
        <FirstRun />
      )}

      <SidePanel open={settingsOpen} title="Oishii settings" onClose={() => setSettingsOpen(false)}>
        {notice && (
          <div className="mb-6">
            <AuthMessage
              isError={notice === 'error'}
              message={notice === 'connected' ? 'Gmail connected.' : 'Couldn’t connect Gmail. Please try again.'}
            />
          </div>
        )}
        <PanelSection title="Gmail" description="Lets you scan Instacart receipts from your inbox into a pantry.">
          <GmailConnectCard connected={gmailConnected} />
        </PanelSection>
        <PanelSection
          title="Dietary preferences"
          description="Recipe ideas hide anything that clashes with what you pick here."
        >
          <DietaryPreferences initialPreferences={preferences} />
        </PanelSection>
      </SidePanel>
    </div>
  );
};
