'use client';

import { useState } from 'react';

import { setPreferences } from '@/api/oishii';
import { AuthMessage } from '@/components/auth/AuthButtons';
import { Button, ToggleChip } from '@/components/oishii/OishiiUI';
import { OISHII_DIETS, OISHII_INTOLERANCES } from '@/constants/oishii';
import type { DietaryPreferences as DietaryPreferencesType } from '@/types/oishii';

interface DietaryPreferencesProps {
  initialPreferences: DietaryPreferencesType;
}

interface ChipGroupProps {
  label: string;
  options: readonly string[];
  selected: string[];
  onToggle: (value: string) => void;
}

const ChipGroup = ({ label, options, selected, onToggle }: ChipGroupProps) => (
  <fieldset className="m-0 border-0 p-0">
    <legend className="mb-2 text-sm font-medium text-fg">{label}</legend>
    <div className="flex flex-wrap gap-2">
      {options.map(value => (
        <ToggleChip key={value} selected={selected.includes(value)} onClick={() => onToggle(value)}>
          {value}
        </ToggleChip>
      ))}
    </div>
  </fieldset>
);

// Chips are toggled locally and saved in one PUT
export const DietaryPreferences = ({ initialPreferences }: DietaryPreferencesProps) => {
  const [intolerances, setIntolerances] = useState<string[]>(initialPreferences.intolerances);
  const [diets, setDiets] = useState<string[]>(initialPreferences.diets);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ isError: false, message: '' });

  const toggle = (value: string, selected: string[], setSelected: (next: string[]) => void) => {
    setMessage({ isError: false, message: '' });
    setSelected(selected.includes(value) ? selected.filter(v => v !== value) : [...selected, value]);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await setPreferences({ intolerances, diets });
      setIntolerances(result.intolerances);
      setDiets(result.diets);
      setMessage({ isError: false, message: 'Preferences saved.' });
    } catch (err) {
      console.error(err);
      setMessage({ isError: true, message: 'Could not save preferences. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <ChipGroup
        label="Intolerances"
        options={OISHII_INTOLERANCES}
        selected={intolerances}
        onToggle={value => toggle(value, intolerances, setIntolerances)}
      />
      <ChipGroup
        label="Diets"
        options={OISHII_DIETS}
        selected={diets}
        onToggle={value => toggle(value, diets, setDiets)}
      />
      <div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save preferences'}
        </Button>
      </div>
      <AuthMessage {...message} />
    </div>
  );
};
