'use client';

import { useState } from 'react';

import { Button } from '@/components/Button';
import { AuthMessage } from '@/components/auth/AuthButtons';
import { FIELD_CLASS, LABEL_CLASS } from '@/components/us/move/MoveUI';
import type { MoveSettings, MoveSettingsInput } from '@/types/move';

interface SettingsPanelProps {
  settings: MoveSettings;
  onSave: (input: MoveSettingsInput) => Promise<string | null>;
}

export const SettingsPanel = ({ settings, onSave }: SettingsPanelProps) => {
  const [moveDate, setMoveDate] = useState(settings.moveDate ?? '');
  const [origin, setOrigin] = useState(settings.origin);
  const [destination, setDestination] = useState(settings.destination);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ isError: false, message: '' });

  const submit = async () => {
    setSaving(true);
    const error = await onSave({ moveDate: moveDate || null, origin: origin.trim(), destination: destination.trim() });
    setSaving(false);
    setMessage(error ? { isError: true, message: error } : { isError: false, message: 'Saved.' });
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={event => {
        event.preventDefault();
        submit();
      }}
    >
      <div>
        <label htmlFor="move-date" className={LABEL_CLASS}>
          Moving day
        </label>
        <input
          id="move-date"
          type="date"
          value={moveDate}
          onChange={event => setMoveDate(event.target.value)}
          className={FIELD_CLASS}
        />
      </div>
      <div>
        <label htmlFor="move-origin" className={LABEL_CLASS}>
          Moving from
        </label>
        <input
          id="move-origin"
          value={origin}
          onChange={event => setOrigin(event.target.value)}
          maxLength={60}
          required
          className={FIELD_CLASS}
        />
      </div>
      <div>
        <label htmlFor="move-destination" className={LABEL_CLASS}>
          Moving to
        </label>
        <input
          id="move-destination"
          value={destination}
          onChange={event => setDestination(event.target.value)}
          maxLength={60}
          required
          className={FIELD_CLASS}
        />
      </div>
      <AuthMessage {...message} />
      <div>
        <Button type="submit" disabled={saving || !origin.trim() || !destination.trim()}>
          {saving ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </form>
  );
};
