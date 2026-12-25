'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { createBrainTrustGame, createBrainTrustPreset, deleteBrainTrustPreset, holdBrainTrustAgain, rematchBrainTrustGame } from '@/api/brainTrust';
import { Avatar } from '@/components/brain-trust/Avatar';
import { CHOICE_BG, CHOICE_TEXT } from '@/components/brain-trust/choiceStyles';
import { SETUP_PANEL, SETUP_TITLE, Stepper, Tiles, Toggle, tileClass } from '@/components/brain-trust/SetupControls';
import {
  BRAIN_TRUST_AVATARS,
  BRAIN_TRUST_CATEGORIES,
  BRAIN_TRUST_CATEGORY_IDS,
  BRAIN_TRUST_COLORS,
  BRAIN_TRUST_HOSTS,
  BRAIN_TRUST_HOST_STYLES,
  BRAIN_TRUST_LIMITS,
  BRAIN_TRUST_TYPE_ROUNDS,
  DEFAULT_BRAIN_TRUST_SETTINGS,
  brainTrustHostArt
} from '@/constants/brainTrust';
import { brainTrustTvRoute } from '@/constants/routes';
import { parseTopics } from '@/utils/brainTrust';
import type { BrainTrustFormat, BrainTrustGameType, BrainTrustPreset, BrainTrustSettings } from '@/types/brainTrust';

interface SettingsFormProps {
  presets: BrainTrustPreset[];
  // A finished game whose rematch this form sets up, starting from its settings (spec TK-06).
  rematchOf?: { gameId: string; settings: BrainTrustSettings };
}

const INPUT =
  'rounded-2xl border-2 border-bt-line/30 bg-bt-night/60 px-4 py-2 text-bt-cream placeholder:text-bt-mist/60 focus:border-bt-gold focus:outline-none';

const clamp = (value: number, limits: { min: number; max: number }) => Math.min(limits.max, Math.max(limits.min, value));

const FORMATS: { value: BrainTrustFormat; label: string; glyph: string }[] = [
  { value: 'multiple_choice', label: 'Multiple choice', glyph: 'A B C D' },
  { value: 'true_false', label: 'True or false', glyph: 'T / F' },
  { value: 'select_all', label: 'Pick all that apply', glyph: '✓ ✓ ✓' },
  { value: 'ordering', label: 'Put in order', glyph: '1 2 3' },
  { value: 'closest_number', label: 'Closest number', glyph: '≈ 42' },
  { value: 'odd_one_out', label: 'Odd one out', glyph: '● ● ○' }
];

const STYLES = BRAIN_TRUST_HOST_STYLES.filter(style => style.value !== 'custom');

const ADVANCED = ['hostStyle', 'voice', 'animals', 'colors', 'questionsPerRound', 'timerSec', 'scoring'] as const;

// How many settings under Advanced settings differ from the defaults.
const advancedChanged = (settings: BrainTrustSettings) =>
  [
    ...ADVANCED.map(key => settings[key] !== DEFAULT_BRAIN_TRUST_SETTINGS[key]),
    !!settings.homeTurf,
    settings.gameType !== 'themed' && FORMATS.some(format => !settings.formats.includes(format.value)),
    BRAIN_TRUST_CATEGORY_IDS.some(id => !settings.categories.includes(id))
  ].filter(Boolean).length;

// What a preset sets, to read while its settings are folded away.
const presetSummary = (settings: BrainTrustSettings) => {
  const { gameType, hostStyle, difficulty, scoring, formats, topicMix, partyTopics, familyFriendly } = settings;
  const style = STYLES.find(s => s.value === hostStyle)?.label ?? 'Custom';
  const topics =
    topicMix !== 'players' && partyTopics.length
      ? `Party topics: ${partyTopics.join(', ')}`
      : topicMix === 'party'
        ? 'Topics from the general mix'
        : "Topics from players' interests";
  return [
    `Host: ${style.toLowerCase()}`,
    difficulty === 'adaptive' ? 'Adaptive difficulty' : `${difficulty[0]!.toUpperCase()}${difficulty.slice(1)} questions`,
    scoring === 'speed' ? 'Faster answers score more' : 'Every right answer scores the same',
    gameType === 'themed' ? 'Themed rounds' : `${FORMATS.filter(f => formats.includes(f.value)).length} of ${FORMATS.length} question types`,
    topics,
    familyFriendly ? 'Family friendly' : 'Adult (18+)'
  ].join(' · ');
};

export const SettingsForm = ({ presets: initialPresets, rematchOf }: SettingsFormProps) => {
  const router = useRouter();
  const [settings, setSettings] = useState<BrainTrustSettings>(
    rematchOf ? { ...DEFAULT_BRAIN_TRUST_SETTINGS, ...rematchOf.settings } : DEFAULT_BRAIN_TRUST_SETTINGS
  );
  const [topicDraft, setTopicDraft] = useState('');
  const [presets, setPresets] = useState(initialPresets);
  const [presetId, setPresetId] = useState<string>();
  const [customizing, setCustomizing] = useState(false);
  const [advanced, setAdvanced] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [cheer, setCheer] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  // The vote to play again waits until the new settings are in, or this form is left (spec TB-30).
  const rematchId = rematchOf?.gameId;
  useEffect(() => {
    if (!rematchId) return undefined;
    void holdBrainTrustAgain(rematchId, true);
    return () => void holdBrainTrustAgain(rematchId, false);
  }, [rematchId]);

  const set = <K extends keyof BrainTrustSettings>(key: K, value: BrainTrustSettings[K]) =>
    setSettings(current => ({ ...current, [key]: value }));

  // Rounds follow the game type unless they were changed.
  const setGameType = (gameType: BrainTrustGameType) =>
    setSettings(current => ({
      ...current,
      gameType,
      rounds: current.rounds === BRAIN_TRUST_TYPE_ROUNDS[current.gameType ?? 'classic'] ? BRAIN_TRUST_TYPE_ROUNDS[gameType] : current.rounds
    }));

  const withDraft = (topics: string[]) => parseTopics([...topics, topicDraft].join(','), BRAIN_TRUST_LIMITS.partyTopics);

  const current = (): BrainTrustSettings => ({
    ...settings,
    rounds: clamp(settings.rounds, BRAIN_TRUST_LIMITS.rounds),
    questionsPerRound: clamp(settings.questionsPerRound, BRAIN_TRUST_LIMITS.questionsPerRound),
    timerSec: clamp(settings.timerSec, BRAIN_TRUST_LIMITS.timerSec),
    partyTopics: withDraft(settings.partyTopics)
  });

  const addTopics = () => {
    set('partyTopics', withDraft(settings.partyTopics));
    setTopicDraft('');
  };

  // Choosing the chosen preset again goes back to the defaults.
  const loadPreset = (preset: BrainTrustPreset) => {
    const off = preset.id === presetId;
    setSettings({ ...DEFAULT_BRAIN_TRUST_SETTINGS, ...(off ? {} : preset.settings) });
    setPresetId(off ? undefined : preset.id);
    setCustomizing(false);
    setTopicDraft('');
  };

  const savePreset = async () => {
    const result = await createBrainTrustPreset(presetName.trim(), current());
    if (result.ok) {
      setPresets(list => [result.data, ...list]);
      setPresetName('');
      set('partyTopics', result.data.settings.partyTopics);
      setTopicDraft('');
    } else {
      setError(result.message);
    }
  };

  const removePreset = async (id: string) => {
    const result = await deleteBrainTrustPreset(id);
    if (!result.ok) return;
    setPresets(list => list.filter(p => p.id !== id));
    if (id === presetId) setPresetId(undefined);
  };

  const toggleFormat = (format: BrainTrustFormat) => {
    const next = settings.formats.includes(format)
      ? settings.formats.filter(f => f !== format)
      : [...settings.formats, format];
    if (next.length) set('formats', next);
  };

  const toggleCategory = (id: string) => {
    const on = settings.categories.includes(id);
    const next = BRAIN_TRUST_CATEGORY_IDS.filter(c => (c === id ? !on : settings.categories.includes(c)));
    if (next.length) set('categories', next);
  };

  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    const result = rematchOf
      ? await rematchBrainTrustGame(rematchOf.gameId, current())
      : await createBrainTrustGame({ settings: current() });
    if (result.ok) {
      router.push(brainTrustTvRoute(result.data.id));
      return;
    }
    setBusy(false);
    setError(result.message);
  };

  const { host, rounds, questionsPerRound, timerSec } = settings;
  const preset = presets.find(p => p.id === presetId);
  // A preset's own settings stay folded away until asked for.
  const settingsOpen = !preset || customizing;
  const changedCount = advancedChanged(settings);

  return (
    <form onSubmit={create} data-bt-colors={settings.colors} className="relative min-h-dvh overflow-hidden bg-bt-night font-sans text-bt-cream">
      {/* eslint-disable-next-line @next/next/no-img-element -- blurred stage art behind the page */}
      <img src={brainTrustHostArt(host, 'idle')} alt="" className="pointer-events-none absolute inset-0 size-full scale-110 object-cover opacity-25 blur-xl" />
      <div className="relative mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-8 pb-44 sm:px-6 sm:pb-36">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={SETUP_TITLE}>Brain Trust</p>
            <h1 className="font-oswald text-5xl font-bold text-bt-cream drop-shadow-[0_0_18px_color-mix(in_srgb,var(--color-bt-gold)_35%,transparent)]">{rematchOf ? 'Rematch' : 'New game'}</h1>
          </div>
          {presets.length > 0 && (
            <ul aria-label="Presets" className="flex flex-wrap items-center gap-2">
              <li className="text-sm text-bt-mist">Presets</li>
              {presets.map(preset => (
                <li key={preset.id} className={`flex items-center overflow-hidden rounded-full border-2 border-bt-gold/70 ${preset.id === presetId ? 'bg-bt-gold' : ''}`}>
                  <button type="button" aria-pressed={preset.id === presetId} onClick={() => loadPreset(preset)} className={`cursor-pointer py-1.5 pr-2 pl-4 font-oswald font-bold ${preset.id === presetId ? 'text-bt-night' : 'text-bt-gold hover:text-bt-cream'}`}>
                    {preset.name}
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete preset ${preset.name}`}
                    onClick={() => removePreset(preset.id)}
                    className={`cursor-pointer py-1.5 pr-3 pl-1 hover:text-bt-wrong ${preset.id === presetId ? 'text-bt-night/60' : 'text-bt-gold/60'}`}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </header>

        {preset && (
          <section className={SETUP_PANEL}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className={SETUP_TITLE}>{preset.name}</h2>
                <p className="mt-1 text-bt-mist">{presetSummary(settings)}</p>
              </div>
              <button
                type="button"
                aria-expanded={customizing}
                aria-controls="preset-settings"
                onClick={() => setCustomizing(open => !open)}
                className="min-h-11 cursor-pointer rounded-full border-2 border-bt-gold/70 px-4 font-oswald font-bold text-bt-gold hover:bg-bt-gold hover:text-bt-night"
              >
                {customizing ? 'Hide settings' : 'Change settings'}
              </button>
            </div>
          </section>
        )}

        <div id="preset-settings" className={settingsOpen ? 'flex flex-col gap-6' : 'hidden'}>
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div className="flex flex-col gap-6">
              <section className={SETUP_PANEL}>
                <h2 className={SETUP_TITLE}>Your host</h2>
                <div
                  className="mt-3 aspect-video overflow-hidden rounded-2xl border-2 border-bt-line/60"
                  onMouseEnter={() => setCheer(true)}
                  onMouseLeave={() => setCheer(false)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- full stage art, sized by its frame */}
                  <img src={brainTrustHostArt(host, cheer ? 'cheer' : 'idle')} alt="" className="size-full object-cover" />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  {BRAIN_TRUST_HOSTS.map(({ value: option, label }) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={host === option}
                      onClick={() => set('host', option)}
                      className={`cursor-pointer overflow-hidden rounded-2xl border-4 transition active:scale-95 ${host === option ? 'border-bt-gold' : 'border-transparent opacity-60 hover:opacity-100'}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- small preview of the stage art */}
                      <img src={brainTrustHostArt(option, 'idle')} alt={label} className="h-24 w-full object-cover object-left" />
                    </button>
                  ))}
                </div>
              </section>

              <section className={SETUP_PANEL}>
                <Toggle
                  label="Adult (18+)"
                  hint={
                    settings.familyFriendly
                      ? 'Off: questions and the host stay clean, and players’ adult topics are left out'
                      : 'On: questions and the host can get adult when a topic calls for it'
                  }
                  on={!settings.familyFriendly}
                  onChange={on => set('familyFriendly', !on)}
                />
              </section>
            </div>

            <div className="flex flex-col gap-6">
              <section className={SETUP_PANEL}>
                <h2 className={SETUP_TITLE}>Game type</h2>
                <div className="mt-3 mb-5">
                  <Tiles
                    label="Game type"
                    value={settings.gameType ?? 'classic'}
                    onChange={setGameType}
                    options={[
                      { value: 'classic', label: 'Classic', hint: 'question types mixed together' },
                      { value: 'themed', label: 'Themed rounds', hint: 'a new type and rule each round, ending with bets', colour: 2 }
                    ]}
                  />
                </div>
                <h2 className={SETUP_TITLE}>Length</h2>
                <div className="mt-3 sm:max-w-56">
                  <Stepper label="Rounds" value={rounds} {...BRAIN_TRUST_LIMITS.rounds} onChange={n => set('rounds', n)} />
                </div>
                <h2 className={`${SETUP_TITLE} mt-5`}>Difficulty</h2>
                <div className="mt-3">
                  <Tiles
                    label="Difficulty"
                    value={settings.difficulty}
                    onChange={value => set('difficulty', value)}
                    options={[
                      { value: 'easy', label: 'Easy' },
                      { value: 'medium', label: 'Medium', colour: 2 },
                      { value: 'hard', label: 'Hard', colour: 1 },
                      { value: 'adaptive', label: 'Adaptive', hint: 'per player' }
                    ]}
                  />
                </div>
              </section>

              <section className={SETUP_PANEL}>
                <h2 className={SETUP_TITLE}>Topics</h2>
                <div className="mt-3">
                  <Tiles
                    label="Topics"
                    value={settings.topicMix}
                    onChange={value => set('topicMix', value)}
                    options={[
                      { value: 'blend', label: 'Interests + party topics' },
                      { value: 'players', label: "Players' interests" },
                      { value: 'party', label: 'Party topics' }
                    ]}
                  />
                </div>
                {settings.topicMix !== 'players' && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-bt-night/60 p-3">
                    {settings.partyTopics.map((topic, i) => (
                      <span key={topic} className={`flex items-center gap-2 rounded-full py-1 pr-2 pl-3 font-oswald font-bold ${CHOICE_BG[i % 4]} ${CHOICE_TEXT[i % 4]}`}>
                        {topic}
                        <button
                          type="button"
                          aria-label={`Remove ${topic}`}
                          onClick={() => set('partyTopics', settings.partyTopics.filter(t => t !== topic))}
                          className="cursor-pointer px-1 opacity-70 hover:opacity-100"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                    {settings.partyTopics.length < BRAIN_TRUST_LIMITS.partyTopics && (
                      <input
                        aria-label="Add a party topic"
                        value={topicDraft}
                        maxLength={BRAIN_TRUST_LIMITS.topicLength}
                        onChange={event => setTopicDraft(event.target.value)}
                        onBlur={addTopics}
                        onKeyDown={event => {
                          if (event.key === 'Enter' || event.key === ',') {
                            event.preventDefault();
                            addTopics();
                          }
                        }}
                        placeholder={settings.partyTopics.length ? 'Add a topic' : 'Add a topic, or leave blank for a general mix'}
                        className="min-w-40 flex-1 bg-transparent px-2 py-1 text-bt-cream placeholder:text-bt-mist/60 focus:outline-none"
                      />
                    )}
                  </div>
                )}
              </section>
            </div>
          </div>

          <button
            type="button"
            aria-expanded={advanced}
            aria-controls="advanced-settings"
            onClick={() => setAdvanced(open => !open)}
            className={`${SETUP_PANEL} flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 text-left hover:border-bt-gold`}
          >
            <span className={SETUP_TITLE}>Advanced settings</span>
            <span className="flex items-center gap-3 text-bt-mist">
              {changedCount ? `${changedCount} changed` : 'Defaults'}
              <span aria-hidden className={`text-bt-gold transition-transform ${advanced ? 'rotate-180' : ''}`}>
                ▾
              </span>
            </span>
          </button>

          <div id="advanced-settings" className={advanced ? 'grid items-start gap-6 lg:grid-cols-2' : 'hidden'}>
            <div className="flex flex-col gap-6">
              <section className={SETUP_PANEL}>
                <h2 className={SETUP_TITLE}>Personality</h2>
                <div role="group" aria-label="Personality" className="mt-4 grid grid-cols-2 gap-2">
                  {STYLES.map((style, i) => (
                    <button
                      key={style.value}
                      type="button"
                      aria-pressed={settings.hostStyle === style.value}
                      onClick={() => set('hostStyle', style.value)}
                      className={`min-h-12 cursor-pointer rounded-2xl px-3 font-oswald text-base font-bold transition active:scale-95 ${tileClass(settings.hostStyle === style.value, i)}`}
                    >
                      {style.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-pressed={settings.hostStyle === 'custom'}
                    onClick={() => set('hostStyle', 'custom')}
                    className={`col-span-2 min-h-12 cursor-pointer rounded-2xl border-2 border-dashed px-3 font-oswald text-base font-bold ${settings.hostStyle === 'custom' ? 'border-bt-cream text-bt-cream' : 'border-bt-mist/40 text-bt-mist hover:text-bt-cream'}`}
                  >
                    Custom…
                  </button>
                </div>
                {settings.hostStyle === 'custom' && (
                  <input
                    aria-label="Describe your host"
                    className={`${INPUT} mt-3 w-full`}
                    value={settings.hostPrompt ?? ''}
                    maxLength={BRAIN_TRUST_LIMITS.hostPrompt}
                    placeholder="Describe your host, e.g. a pirate captain who loves terrible puns"
                    onChange={event => set('hostPrompt', event.target.value)}
                  />
                )}
                <div className="mt-4">
                  <Toggle label="Host speaks out loud" hint="Off: captions only, no voice credits used" on={settings.voice} onChange={on => set('voice', on)} />
                </div>
              </section>

              <section className={SETUP_PANEL}>
                <h2 className={SETUP_TITLE}>Player animals</h2>
                <div className="mt-3">
                  <Tiles
                    label="Player animals"
                    value={settings.animals}
                    onChange={value => set('animals', value)}
                    options={[
                      { value: 'sticker', label: 'Flat stickers' },
                      { value: 'cartoon', label: 'Bright cartoon' }
                    ]}
                  />
                </div>
                <div className="mt-3 grid grid-cols-8 gap-2">
                  {BRAIN_TRUST_AVATARS.map(({ id }) => (
                    <Avatar key={id} player={{ avatar: id }} animals={settings.animals} className="w-full" />
                  ))}
                </div>
              </section>

              <section className={SETUP_PANEL}>
                <h2 className={SETUP_TITLE}>Colors</h2>
                <div role="group" aria-label="Colors" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {BRAIN_TRUST_COLORS.map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      data-bt-colors={value}
                      aria-pressed={settings.colors === value}
                      onClick={() => set('colors', value)}
                      className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 bg-bt-navy px-2 py-3 transition active:scale-95 ${
                        settings.colors === value ? 'border-bt-cream ring-2 ring-bt-cream' : 'border-bt-line/30'
                      }`}
                    >
                      <span className="font-oswald font-bold text-bt-gold">{label}</span>
                      <span aria-hidden className="flex gap-1">
                        {CHOICE_BG.map((bg, i) => (
                          <span key={bg} className={`flex size-6 items-center justify-center rounded-full font-oswald text-xs font-bold ${bg} ${CHOICE_TEXT[i]}`}>
                            {'ABCD'[i]}
                          </span>
                        ))}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section className={SETUP_PANEL}>
                <h2 className={SETUP_TITLE}>Pace</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <Stepper label="Questions per round" value={questionsPerRound} {...BRAIN_TRUST_LIMITS.questionsPerRound} onChange={n => set('questionsPerRound', n)} />
                  <Stepper label="Seconds to answer" value={timerSec} {...BRAIN_TRUST_LIMITS.timerSec} step={5} unit="s" onChange={n => set('timerSec', n)} />
                </div>
                <h2 className={`${SETUP_TITLE} mt-5`}>Scoring</h2>
                <div className="mt-3">
                  <Tiles
                    label="Scoring"
                    value={settings.scoring}
                    onChange={value => set('scoring', value)}
                    options={[
                      { value: 'flat', label: 'Every right answer scores the same' },
                      { value: 'speed', label: 'Faster answers score more' }
                    ]}
                  />
                </div>
                <div className="mt-5">
                  <Toggle
                    label="Home-turf bonus"
                    hint="25% more for getting a question on your own interests right. Everyone gets the same number of them"
                    on={!!settings.homeTurf}
                    onChange={on => set('homeTurf', on)}
                  />
                </div>
              </section>
            </div>

            <div className="flex flex-col gap-6">
              {settings.gameType !== 'themed' && (
                <section className={SETUP_PANEL}>
                  <h2 className={SETUP_TITLE}>Question types</h2>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {FORMATS.map(format => {
                      const on = settings.formats.includes(format.value);
                      return (
                        <button
                          key={format.value}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleFormat(format.value)}
                          className={`flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 px-2 text-center transition active:scale-95 ${
                            on ? 'border-bt-cream bg-bt-teal text-bt-cream' : 'border-bt-line/20 bg-bt-night/60 text-bt-mist/60 hover:text-bt-mist'
                          }`}
                        >
                          <span aria-hidden className="font-oswald text-2xl font-bold">
                            {format.glyph}
                          </span>
                          <span className="text-sm leading-tight font-semibold">{format.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              <section className={SETUP_PANEL}>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className={SETUP_TITLE}>General mix</h2>
                  {settings.categories.length < BRAIN_TRUST_CATEGORY_IDS.length && (
                    <button
                      type="button"
                      onClick={() => set('categories', BRAIN_TRUST_CATEGORY_IDS)}
                      className="cursor-pointer text-sm font-semibold text-bt-gold hover:underline"
                    >
                      Turn all on
                    </button>
                  )}
                </div>
                <p className="mt-1 text-sm text-bt-mist">
                  Used when there are no interests or party topics, and to fill any gaps.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {BRAIN_TRUST_CATEGORIES.map(category => {
                    const on = settings.categories.includes(category.id);
                    return (
                      <button
                        key={category.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggleCategory(category.id)}
                        className={`cursor-pointer rounded-full border-2 px-3 py-1 text-sm font-semibold transition active:scale-95 ${
                          on ? 'border-bt-cream bg-bt-teal text-bt-cream' : 'border-bt-line/20 bg-bt-night/60 text-bt-mist/60 hover:text-bt-mist'
                        }`}
                      >
                        {category.label}
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <input aria-label="Preset name" className={`${INPUT} w-44`} value={presetName} placeholder="Preset name" onChange={event => setPresetName(event.target.value)} />
            <button
              type="button"
              disabled={!presetName.trim()}
              onClick={savePreset}
              className="cursor-pointer rounded-full border-2 border-bt-gold/70 px-4 py-2 font-oswald font-bold text-bt-gold hover:bg-bt-gold hover:text-bt-night disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-bt-gold"
            >
              Save as preset
            </button>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t-2 border-bt-line/40 bg-bt-night/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3 sm:px-6 sm:py-4">
          <p className="font-oswald text-base text-bt-mist sm:text-xl">
            <span className="text-bt-cream">{rounds * questionsPerRound} questions</span> · {rounds} {rounds === 1 ? 'round' : 'rounds'} · {timerSec}s each
          </p>
          <button
            type="submit"
            disabled={busy}
            className="cursor-pointer rounded-full bg-bt-gold px-6 py-3 font-oswald text-xl font-bold sm:px-10 sm:py-4 sm:text-2xl text-bt-night shadow-[0_0_28px_color-mix(in_srgb,var(--color-bt-gold)_55%,transparent)] transition hover:scale-105 active:scale-95 disabled:cursor-wait disabled:opacity-70 disabled:hover:scale-100"
          >
            {busy ? 'Setting the stage…' : rematchOf ? 'Start the rematch' : 'Create game'}
          </button>
          {error && (
            <p role="alert" className="w-full text-bt-wrong">
              {error}
            </p>
          )}
        </div>
      </div>
    </form>
  );
};
