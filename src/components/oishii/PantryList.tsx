'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';

import { createPantry, listPantries } from '@/api/oishii';
import { OISHII_ROUTE } from '@/constants/routes';
import { containedButtonSx, fieldSx } from '@/components/scorebook/fieldStyles';
import type { Pantry } from '@/types/oishii';

interface PantryListProps {
  initialPantries: Pantry[];
}

export const PantryList = ({ initialPantries }: PantryListProps) => {
  const router = useRouter();
  const [pantries, setPantries] = useState(initialPantries);
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setSubmitting(true);
    setError(null);
    try {
      await createPantry(trimmed);
      setName('');
      setPantries(await listPantries());
      router.refresh();
    } catch (err) {
      console.error(err);
      setError('Could not create pantry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="max-w-xl rounded-xl border border-line bg-surface p-6 text-fg shadow-sm">
        <h2 className="mb-3 text-lg font-semibold text-fg">New pantry</h2>
        <div className="flex items-center gap-2">
          <TextField
            label="Pantry name"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleCreate();
            }}
            size="small"
            fullWidth
            placeholder="e.g. Home kitchen"
            disabled={submitting}
            sx={fieldSx}
          />
          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={submitting || !name.trim()}
            sx={containedButtonSx}
          >
            {submitting ? 'Creating...' : 'Create'}
          </Button>
        </div>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </section>

      {pantries.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line p-10 text-center">
          <p className="text-muted">No pantries yet. Create one above to get started.</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pantries.map(pantry => (
            <li key={pantry.id}>
              <Link
                href={`${OISHII_ROUTE}/${pantry.id}`}
                className="block h-full rounded-lg border border-line bg-surface p-5 transition hover:border-accent/60 hover:bg-surface-raised"
              >
                <h2 className="mb-2 text-xl font-semibold text-fg">{pantry.name}</h2>
                <p className="text-sm text-muted">
                  {pantry.memberUserIds.length} member{pantry.memberUserIds.length === 1 ? '' : 's'}
                </p>
                <p className="mt-2 text-xs text-subtle">
                  Updated {new Date(pantry.updatedAt).toLocaleDateString()}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
