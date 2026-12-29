'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';

import { saveMoveSettings } from '@/api/move';
import { Button } from '@/components/Button';
import { SidePanel } from '@/components/SidePanel';
import { AuthMessage } from '@/components/auth/AuthButtons';

export interface MadisonOption {
  id: string;
  label: string;
  detail: string;
  picture: React.ReactNode;
}

interface MadisonChooserProps {
  field: 'homeId' | 'tvId';
  // "home" or "TV"
  noun: string;
  options: MadisonOption[];
  chosenId?: string;
}

/** Picks the home or TV we're going with. The choice is shared and can be changed or cleared. */
export const MadisonChooser = ({ field, noun, options, chosenId }: MadisonChooserProps) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const close = useCallback(() => setOpen(false), []);

  const choose = async (id: string | null) => {
    setSaving(true);
    setError('');
    const result = await saveMoveSettings({ [field]: id }).catch(() => null);
    setSaving(false);
    if (!result?.ok) {
      setError('Couldn’t save. Try again.');
      return;
    }
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          setError('');
          setOpen(true);
        }}
        className="relative mt-4 self-start"
      >
        {chosenId ? `Change ${noun}` : `Choose a ${noun}`}
      </Button>
      <SidePanel open={open} title={`Choose a ${noun}`} onClose={close}>
        <div className="flex flex-col gap-3">
          <AuthMessage isError message={error} />
          <ul className="flex flex-col gap-3">
            {options.map(option => {
              const chosen = option.id === chosenId;
              return (
                <li key={option.id}>
                  <button
                    type="button"
                    aria-pressed={chosen}
                    disabled={saving}
                    onClick={() => choose(option.id)}
                    className={`grid w-full cursor-pointer grid-cols-[8rem_minmax(0,1fr)] items-center overflow-hidden rounded-xl border-2 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-wait disabled:opacity-60 ${
                      chosen ? 'border-accent' : 'border-line hover:border-fg/30'
                    }`}
                  >
                    <span className="relative flex h-full min-h-24 items-center justify-center bg-surface-raised">
                      {option.picture}
                    </span>
                    <span className="p-3">
                      <span className="block font-semibold text-fg">{option.label}</span>
                      <span className="block text-sm text-muted">{option.detail}</span>
                      {chosen && <span className="block text-sm font-medium text-link">Our choice</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        {chosenId && (
          <Button variant="ghost" size="sm" disabled={saving} onClick={() => choose(null)} className="mt-4">
            Clear our choice
          </Button>
        )}
      </SidePanel>
    </>
  );
};
