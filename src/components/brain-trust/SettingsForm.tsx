'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { createBrainTrustGame, createBrainTrustPreset, deleteBrainTrustPreset } from '@/api/brainTrust';
import { Button } from '@/components/Button';
import {
  BRAIN_TRUST_HOST_STYLES,
  BRAIN_TRUST_LIMITS,
  DEFAULT_BRAIN_TRUST_SETTINGS,
  brainTrustHostArt
} from '@/constants/brainTrust';
import { brainTrustTvRoute } from '@/constants/routes';
import { parseTopics } from '@/utils/brainTrust';
import type { BrainTrustFormat, BrainTrustPreset, BrainTrustSettings } from '@/types/brainTrust';

interface SettingsFormProps {
  presets: BrainTrustPreset[];
}

const FIELD = 'rounded-lg border border-line bg-surface-raised px-3 py-2 text-fg';
const LABEL = 'flex flex-col gap-1.5 text-sm font-semibold text-fg';

const clamp = (value: number, limits: { min: number; max: number }) => Math.min(limits.max, Math.max(limits.min, value));

const FORMATS: { value: BrainTrustFormat; label: string }[] = [
  { value: 'multiple_choice', label: 'Multiple choice' },
  { value: 'true_false', label: 'True or false' },
  { value: 'select_all', label: 'Pick all that apply' },
  { value: 'ordering', label: 'Put in order' },
  { value: 'type_in', label: 'Type the answer' },
  { value: 'closest_number', label: 'Closest number' },
  { value: 'odd_one_out', label: 'Odd one out' }
];

export const SettingsForm = ({ presets: initialPresets }: SettingsFormProps) => {
  const router = useRouter();
  const [settings, setSettings] = useState<BrainTrustSettings>(DEFAULT_BRAIN_TRUST_SETTINGS);
  const [topicsText, setTopicsText] = useState('');
  const [ownerPlays, setOwnerPlays] = useState(true);
  const [presets, setPresets] = useState(initialPresets);
  const [presetName, setPresetName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const set = <K extends keyof BrainTrustSettings>(key: K, value: BrainTrustSettings[K]) =>
    setSettings(current => ({ ...current, [key]: value }));

  const current = (): BrainTrustSettings => ({
    ...settings,
    rounds: clamp(settings.rounds, BRAIN_TRUST_LIMITS.rounds),
    questionsPerRound: clamp(settings.questionsPerRound, BRAIN_TRUST_LIMITS.questionsPerRound),
    timerSec: clamp(settings.timerSec, BRAIN_TRUST_LIMITS.timerSec),
    partyTopics: parseTopics(topicsText, BRAIN_TRUST_LIMITS.partyTopics)
  });

  const loadPreset = (preset: BrainTrustPreset) => {
    setSettings({ ...DEFAULT_BRAIN_TRUST_SETTINGS, ...preset.settings });
    setTopicsText(preset.settings.partyTopics.join(', '));
  };

  const savePreset = async () => {
    const result = await createBrainTrustPreset(presetName.trim(), current());
    if (result.ok) {
      setPresets(list => [result.data, ...list]);
      setPresetName('');
      setTopicsText(result.data.settings.partyTopics.join(', '));
    } else {
      setError(result.message);
    }
  };

  const removePreset = async (presetId: string) => {
    const result = await deleteBrainTrustPreset(presetId);
    if (result.ok) setPresets(list => list.filter(p => p.id !== presetId));
  };

  const toggleFormat = (format: BrainTrustFormat) => {
    const next = settings.formats.includes(format)
      ? settings.formats.filter(f => f !== format)
      : [...settings.formats, format];
    if (next.length) set('formats', next);
  };

  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    const result = await createBrainTrustGame({ settings: current(), ownerPlays });
    if (result.ok) {
      router.push(brainTrustTvRoute(result.data.id));
      return;
    }
    setBusy(false);
    setError(result.message);
  };

  const number = (key: 'rounds' | 'questionsPerRound' | 'timerSec', label: string) => {
    const limits = BRAIN_TRUST_LIMITS[key];
    return (
      <label className={LABEL}>
        {label}
        <input
          type="number"
          className={FIELD}
          min={limits.min}
          max={limits.max}
          value={settings[key] || ''}
          onChange={event => set(key, Math.floor(Number(event.target.value)) || 0)}
          onBlur={() => set(key, clamp(settings[key], limits))}
        />
      </label>
    );
  };

  return (
    <form onSubmit={create} className="flex flex-col gap-8">
      {presets.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-fg">Presets</h2>
          <ul className="flex flex-wrap gap-2">
            {presets.map(preset => (
              <li key={preset.id} className="flex items-center overflow-hidden rounded-full border border-line bg-surface">
                <button type="button" className="cursor-pointer px-3 py-1.5 text-sm text-fg hover:bg-surface-raised" onClick={() => loadPreset(preset)}>
                  {preset.name}
                </button>
                <button
                  type="button"
                  aria-label={`Delete preset ${preset.name}`}
                  className="cursor-pointer border-l border-line px-2 py-1.5 text-sm text-muted hover:text-danger"
                  onClick={() => removePreset(preset.id)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        {number('rounds', 'Rounds')}
        {number('questionsPerRound', 'Questions per round')}
        {number('timerSec', 'Seconds to answer')}
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <label className={LABEL}>
          Difficulty
          <select className={FIELD} value={settings.difficulty} onChange={event => set('difficulty', event.target.value as BrainTrustSettings['difficulty'])}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="adaptive">Adaptive (each player&apos;s questions get harder or easier)</option>
          </select>
        </label>
        <label className={LABEL}>
          Scoring
          <select className={FIELD} value={settings.scoring} onChange={event => set('scoring', event.target.value as BrainTrustSettings['scoring'])}>
            <option value="speed">Faster answers score more</option>
            <option value="flat">Every right answer scores the same</option>
          </select>
        </label>
        <label className={LABEL}>
          Topics
          <select className={FIELD} value={settings.topicMix} onChange={event => set('topicMix', event.target.value as BrainTrustSettings['topicMix'])}>
            <option value="blend">Players&apos; interests and party topics</option>
            <option value="players">Players&apos; interests only</option>
            <option value="party">Party topics only</option>
          </select>
        </label>
        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-sm font-semibold text-fg">Question types</legend>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
            {FORMATS.map(({ value, label }) => (
              <label key={value} className="flex items-center gap-2 text-sm text-fg">
                <input type="checkbox" checked={settings.formats.includes(value)} onChange={() => toggleFormat(value)} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      {settings.topicMix !== 'players' && (
        <label className={LABEL}>
          Party topics
          <textarea
            className={`${FIELD} min-h-20`}
            value={topicsText}
            placeholder="Comma-separated, e.g. 80s movies, Space, Cheese"
            onChange={event => setTopicsText(event.target.value)}
          />
          <span className="font-normal text-muted">Up to {BRAIN_TRUST_LIMITS.partyTopics}. Leave blank for a general mix.</span>
        </label>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-fg">Host</h2>
        <div className="flex flex-wrap gap-3">
          {(['m', 'f'] as const).map(host => (
            <button
              key={host}
              type="button"
              aria-pressed={settings.host === host}
              onClick={() => set('host', host)}
              className={`cursor-pointer overflow-hidden rounded-xl border-2 ${settings.host === host ? 'border-accent' : 'border-line'}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- small preview of the stage art */}
              <img src={brainTrustHostArt(host, 'idle')} alt={host === 'm' ? 'Host M' : 'Host F'} className="h-24 w-[170px] object-cover object-left" />
            </button>
          ))}
        </div>
        <label className={`${LABEL} sm:max-w-xs`}>
          Personality
          <select className={FIELD} value={settings.hostStyle} onChange={event => set('hostStyle', event.target.value as BrainTrustSettings['hostStyle'])}>
            {BRAIN_TRUST_HOST_STYLES.map(style => (
              <option key={style.value} value={style.value}>
                {style.label}
              </option>
            ))}
          </select>
        </label>
        {settings.hostStyle === 'custom' && (
          <label className={LABEL}>
            Describe your host
            <input
              className={FIELD}
              value={settings.hostPrompt ?? ''}
              maxLength={BRAIN_TRUST_LIMITS.hostPrompt}
              placeholder="e.g. a pirate captain who loves terrible puns"
              onChange={event => set('hostPrompt', event.target.value)}
            />
          </label>
        )}
        <label className="flex items-center gap-2 text-fg">
          <input type="checkbox" checked={settings.voice} onChange={event => set('voice', event.target.checked)} />
          Host speaks out loud
          <span className="text-sm text-muted">(off: captions only, no voice credits used)</span>
        </label>
      </section>

      <section className="flex flex-col gap-2">
        <label className="flex items-center gap-2 text-fg">
          <input type="checkbox" checked={settings.familyFriendly} onChange={event => set('familyFriendly', event.target.checked)} />
          Family-friendly
        </label>
        <label className="flex items-center gap-2 text-fg">
          <input type="checkbox" checked={!!settings.homeTurf} onChange={event => set('homeTurf', event.target.checked)} />
          Home-turf bonus
          <span className="text-sm text-muted">(×1.5 for getting a question on your own interests right)</span>
        </label>
        <label className="flex items-center gap-2 text-fg">
          <input type="checkbox" checked={ownerPlays} onChange={event => setOwnerPlays(event.target.checked)} />
          I&apos;m playing too
        </label>
      </section>

      <div className="flex flex-wrap items-end gap-3 border-t border-line pt-6">
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? 'Setting the stage…' : 'Create game'}
        </Button>
        <div className="flex items-end gap-2">
          <input
            aria-label="Preset name"
            className={FIELD}
            value={presetName}
            placeholder="Preset name"
            onChange={event => setPresetName(event.target.value)}
          />
          <Button variant="secondary" disabled={!presetName.trim()} onClick={savePreset}>
            Save as preset
          </Button>
        </div>
      </div>
      {error && <p className="text-danger">{error}</p>}
    </form>
  );
};
