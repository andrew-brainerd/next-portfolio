'use client';

import { useState } from 'react';

import { saveBrainTrustProfile } from '@/api/brainTrust';
import { Button } from '@/components/Button';
import { BRAIN_TRUST_LIMITS } from '@/constants/brainTrust';
import { parseTopics } from '@/utils/brainTrust';
import type { BrainTrustDifficulty, BrainTrustInterest, BrainTrustInterestDepth, BrainTrustProfile } from '@/types/brainTrust';

interface ProfileFormProps {
  profile: BrainTrustProfile;
}

const FIELD = 'rounded-lg border border-line bg-surface-raised px-3 py-2 text-fg';

const DEPTHS: { value: BrainTrustInterestDepth; label: string }[] = [
  { value: 'casual', label: 'Casual' },
  { value: 'fan', label: 'Fan' },
  { value: 'expert', label: 'Expert' }
];

export const ProfileForm = ({ profile }: ProfileFormProps) => {
  const [nickname, setNickname] = useState(profile.nickname ?? '');
  const [interests, setInterests] = useState<BrainTrustInterest[]>(profile.interests);
  const [draft, setDraft] = useState('');
  const [blocked, setBlocked] = useState(profile.blockedTopics.join(', '));
  const [difficulty, setDifficulty] = useState<BrainTrustDifficulty>(profile.difficulty);
  const [status, setStatus] = useState<{ ok: boolean; text: string }>();
  const [busy, setBusy] = useState(false);

  const add = () => {
    const label = draft.trim();
    if (!label || interests.some(i => i.label.toLowerCase() === label.toLowerCase())) return;
    setInterests(list => [...list, { label, depth: 'fan' as const }].slice(0, BRAIN_TRUST_LIMITS.interests));
    setDraft('');
  };

  const save = async () => {
    setBusy(true);
    const result = await saveBrainTrustProfile({
      nickname: nickname.trim(),
      interests,
      blockedTopics: parseTopics(blocked, BRAIN_TRUST_LIMITS.interests),
      difficulty
    });
    setBusy(false);
    if (!result.ok) {
      setStatus({ ok: false, text: result.message });
      return;
    }
    // The server fixes spelling and casing, so show what it kept.
    setNickname(result.data.nickname ?? '');
    setInterests(result.data.interests);
    setBlocked(result.data.blockedTopics.join(', '));
    setStatus({ ok: true, text: 'Saved' });
  };

  return (
    <div className="flex flex-col gap-6">
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-fg sm:max-w-xs">
        Nickname
        <input
          className={FIELD}
          value={nickname}
          maxLength={BRAIN_TRUST_LIMITS.displayName}
          autoComplete="nickname"
          placeholder="Leave blank to use your account name"
          onChange={event => setNickname(event.target.value)}
        />
      </label>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-fg">Things you know a lot about</h2>
        <p className="text-sm text-muted">
          Questions are written around these, and the TV shows who each one is for. Only the topics are sent to the AI, never
          your name or account.
        </p>
        <ul className="flex flex-col gap-2">
          {interests.map(interest => (
            <li key={interest.label} className="flex items-center gap-2">
              <span className="flex-1 text-fg">{interest.label}</span>
              <select
                aria-label={`How well you know ${interest.label}`}
                className={FIELD}
                value={interest.depth}
                onChange={event =>
                  setInterests(list =>
                    list.map(i => (i.label === interest.label ? { ...i, depth: event.target.value as BrainTrustInterestDepth } : i))
                  )
                }
              >
                {DEPTHS.map(d => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
              <Button variant="ghost" size="sm" onClick={() => setInterests(list => list.filter(i => i.label !== interest.label))}>
                Remove
              </Button>
            </li>
          ))}
        </ul>
        <form
          className="flex gap-2"
          onSubmit={event => {
            event.preventDefault();
            add();
          }}
        >
          <input
            aria-label="New interest"
            className={`${FIELD} flex-1`}
            value={draft}
            maxLength={BRAIN_TRUST_LIMITS.topicLength}
            placeholder="e.g. 90s anime, Godot, baking bread"
            onChange={event => setDraft(event.target.value)}
          />
          <Button type="submit" variant="secondary" disabled={!draft.trim()}>
            Add
          </Button>
        </form>
      </section>

      <label className="flex flex-col gap-1.5 text-sm font-semibold text-fg">
        Topics to avoid
        <input className={FIELD} value={blocked} placeholder="Comma-separated" onChange={event => setBlocked(event.target.value)} />
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-semibold text-fg sm:max-w-xs">
        Usual difficulty
        <select className={FIELD} value={difficulty} onChange={event => setDifficulty(event.target.value as BrainTrustDifficulty)}>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </label>

      <div className="flex items-center gap-3">
        <Button size="lg" disabled={busy} onClick={save}>
          {busy ? 'Saving…' : 'Save'}
        </Button>
        {status && <p className={status.ok ? 'text-success' : 'text-danger'}>{status.text}</p>}
      </div>
    </div>
  );
};
