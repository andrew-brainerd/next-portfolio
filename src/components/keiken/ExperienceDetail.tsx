'use client';

import { useState } from 'react';

import { PrimaryButton } from '@/components/auth/AuthButtons';
import { PhotoSection } from '@/components/keiken/PhotoSection';
import { RatingStars } from '@/components/keiken/RatingStars';
import { deleteExperience } from '@/api/keiken';
import type { Experience, GroupMember } from '@/types/keiken';
import { formatExperienceDate, mapsUrl } from '@/utils/keiken';

interface ExperienceDetailProps {
  experience: Experience;
  onEdit: () => void;
  onMarkDone: () => void;
  onDeleted: () => void;
  onUpdated: (experience: Experience) => void;
  members: GroupMember[];
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <dt className="text-xs uppercase tracking-wide text-subtle">{label}</dt>
    <dd className="mt-0.5 whitespace-pre-line text-sm text-fg">{children}</dd>
  </div>
);

export const ExperienceDetail = ({
  experience,
  onEdit,
  onMarkDone,
  onDeleted,
  onUpdated,
  members
}: ExperienceDetailProps) => {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const isWishlist = experience.status === 'wishlist';

  const remove = async () => {
    setBusy(true);
    const result = await deleteExperience(experience.experienceGroupId, experience.experienceId);
    if (result.ok) {
      onDeleted();
    } else {
      setError(result.message);
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              isWishlist ? 'bg-surface-raised text-muted' : 'bg-accent-soft text-link'
            }`}
          >
            {isWishlist ? 'Want to try' : 'Done'}
          </span>
          {experience.category && <span className="text-xs text-muted">{experience.category}</span>}
        </div>
        <h3 className="mt-2 font-oswald text-2xl leading-tight text-fg">{experience.title}</h3>
        {experience.rating !== null && (
          <div className="mt-2">
            <RatingStars rating={experience.rating} readonly />
          </div>
        )}
        {members.length > 1 && Object.keys(experience.ratings).length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
            {members
              .filter(member => experience.ratings[member.uid] !== undefined)
              .map(member => (
                <li key={member.uid}>
                  {member.name} <span className="text-fg">★ {experience.ratings[member.uid]}</span>
                </li>
              ))}
          </ul>
        )}
      </div>

      <PhotoSection experience={experience} onUpdated={onUpdated} />

      <dl className="flex flex-col gap-4">
        {experience.date && <Row label="When">{formatExperienceDate(experience.date)}</Row>}
        {experience.location && (
          <Row label="Where">
            <a
              href={mapsUrl(experience.location)}
              target="_blank"
              rel="noreferrer"
              className="text-link hover:underline"
            >
              {experience.location}
            </a>
          </Row>
        )}
        {experience.link && (
          <Row label="Link">
            <a href={experience.link} target="_blank" rel="noreferrer" className="break-all text-link hover:underline">
              {experience.link.replace(/^https?:\/\//, '')}
            </a>
          </Row>
        )}
        {experience.description && <Row label="Description">{experience.description}</Row>}
        {experience.notes && <Row label="Notes">{experience.notes}</Row>}
      </dl>

      <div className="flex flex-col gap-2">
        {isWishlist && (
          <PrimaryButton type="button" onClick={onMarkDone}>
            Mark as done
          </PrimaryButton>
        )}
        <button
          type="button"
          onClick={onEdit}
          className="w-full cursor-pointer rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-fg hover:border-fg/30"
        >
          Edit
        </button>
      </div>

      <div className="border-t border-line pt-5">
        {confirming ? (
          <div className="flex flex-wrap items-center gap-2">
            <p className="w-full text-sm text-fg">Delete “{experience.title}”? This can’t be undone.</p>
            <button
              type="button"
              onClick={remove}
              disabled={busy}
              className="cursor-pointer rounded-lg border border-danger px-3 py-1.5 text-sm text-danger hover:bg-danger/10 disabled:opacity-50"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="cursor-pointer rounded-lg border border-line px-3 py-1.5 text-sm text-fg hover:border-fg/40"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="cursor-pointer text-sm text-danger hover:underline"
          >
            Delete
          </button>
        )}
        {error && <p className="mt-2 text-sm text-danger">{error}</p>}
      </div>
    </div>
  );
};
