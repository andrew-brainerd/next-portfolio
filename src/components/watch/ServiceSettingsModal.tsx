'use client';

import { useEffect, useState } from 'react';

import type { StreamingServiceRef } from 'types/watch';
import { getWatchServices, updateWatchSettings } from 'api/watch';
import Link from 'next/link';

import { Modal } from 'components/peapod/Modal';
import { WATCH_USAGE_ROUTE } from 'constants/routes';
import { useShowRentalTitles } from 'hooks/useShowRentalTitles';
import { YoutubeConnectCard } from 'components/watch/YoutubeConnectCard';

interface ServiceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  // null until the library has loaded: saving before then would replace the real list
  currentServices: string[] | null;
  youtubeConnected: boolean;
  youtubeNotice?: 'connected' | 'error' | null;
  onSaved: () => void | Promise<void>;
}

export const ServiceSettingsModal = ({
  isOpen,
  onClose,
  currentServices,
  youtubeConnected,
  youtubeNotice = null,
  onSaved
}: ServiceSettingsModalProps) => {
  // Applies immediately (per browser), unlike the services list which saves with the button
  const [showRentalTitles, setShowRentalTitles] = useShowRentalTitles();
  const [services, setServices] = useState<StreamingServiceRef[]>([]);
  // The user's own changes; null while they haven't made any
  const [edited, setEdited] = useState<Set<string> | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setEdited(null);
    setError('');
    setLoading(true);
    getWatchServices()
      .catch(() => undefined)
      .then(res => {
        setServices(res ?? []);
        if (!res) setError('Couldn’t load the list of services.');
        setLoading(false);
      });
  }, [isOpen]);

  const selected = edited ?? new Set(currentServices ?? []);

  const toggle = (id: string) => {
    setEdited(prev => {
      const next = new Set(prev ?? currentServices ?? []);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const save = async () => {
    if (!edited) {
      onClose();
      return;
    }
    setSaving(true);
    setError('');
    try {
      await updateWatchSettings({ services: [...edited] });
      await onSaved();
      onClose();
    } catch {
      setError('Couldn’t save your services. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-lg border border-line bg-surface p-5">
        <h2 className="mb-4 text-lg font-semibold text-fg">Watch settings</h2>

        <YoutubeConnectCard connected={youtubeConnected} notice={youtubeNotice} />

        <h3 className="mt-6 font-semibold text-fg">My streaming services</h3>
        <p className="mt-1 text-xs text-muted">
          Pick the services you subscribe to — we&apos;ll highlight what you can watch now.
        </p>

        {loading ? (
          <p className="mt-4 text-sm text-muted">Loading services…</p>
        ) : (
          <div className="mt-4 grid max-h-72 grid-cols-2 gap-1.5 overflow-y-auto">
            {services.map(service => {
              const on = selected.has(service.id);
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => toggle(service.id)}
                  disabled={!currentServices}
                  className={`flex items-center gap-2 rounded border px-2 py-1.5 text-left text-sm transition-colors ${
                    on
                      ? 'border-accent bg-accent-soft text-fg'
                      : 'border-line bg-surface-raised text-muted hover:border-muted'
                  }`}
                >
                  <span
                    className={`h-3.5 w-3.5 shrink-0 rounded-sm border ${
                      on ? 'border-accent bg-accent' : 'border-line'
                    }`}
                  />
                  <span className="truncate">{service.name}</span>
                </button>
              );
            })}
          </div>
        )}

        <h3 className="mt-6 font-semibold text-fg">Display</h3>
        <label className="mt-2 flex items-center gap-2 text-sm text-fg">
          <input
            type="checkbox"
            checked={showRentalTitles}
            onChange={e => setShowRentalTitles(e.target.checked)}
            className="h-4 w-4 accent-accent"
          />
          Show titles that are only available to rent or buy
        </label>

        <Link href={WATCH_USAGE_ROUTE} className="mt-4 inline-block text-sm text-link hover:underline">
          Streaming API usage →
        </Link>

        {error && <p className="mt-4 text-sm text-danger">{error}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded px-3 py-1.5 text-sm text-muted hover:text-fg">
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="rounded bg-accent px-3 py-1.5 text-sm text-on-accent transition-colors hover:bg-accent-hover disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </Modal>
  );
};
