'use client';

import { useState } from 'react';

import { AuthField } from '@/components/auth/AuthField';
import { AuthMessage, PrimaryButton } from '@/components/auth/AuthButtons';
import { Chip } from '@/components/keiken/Chips';
import { RatingStars } from '@/components/keiken/RatingStars';
import { createExperience, updateExperience } from '@/api/keiken';
import type { Experience, ExperienceInput, ExperienceStatus } from '@/types/keiken';
import { joinExperienceDate, splitExperienceDate } from '@/utils/keiken';

interface ExperienceFormProps {
  groupId: string;
  categories: string[];
  experience?: Experience;
  // Overrides the experience's own status, e.g. "Mark as done" opens a wishlist item as done
  initialStatus?: ExperienceStatus;
  onSaved: (experience: Experience) => void;
  uid: string | undefined;
  // Shared groups rate per person, so the stars are labelled "Your rating"
  shared?: boolean;
}

const STATUSES: { value: ExperienceStatus; label: string }[] = [
  { value: 'done', label: 'Done' },
  { value: 'wishlist', label: 'Want to try' }
];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

const SELECT_CLASS =
  'w-full cursor-pointer rounded-lg border border-line bg-canvas px-2 py-2 text-sm text-fg focus:border-link focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-60';

const TEXTAREA_CLASS =
  'w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-fg placeholder:text-subtle focus:border-link focus:outline-none focus-visible:ring-2 focus-visible:ring-focus';

// Title and status first; the rest is optional (keiken spec FR-08)
export const ExperienceForm = ({
  groupId,
  categories,
  experience,
  initialStatus,
  onSaved,
  uid,
  shared = false
}: ExperienceFormProps) => {
  const initialDate = splitExperienceDate(experience?.date ?? '');
  const legacyDate = experience?.date && !initialDate.month ? experience.date : '';

  const [status, setStatus] = useState<ExperienceStatus>(initialStatus ?? experience?.status ?? 'done');
  const [title, setTitle] = useState(experience?.title ?? '');
  const [category, setCategory] = useState(experience?.category ?? '');
  // Each member edits only their own rating; the API averages them
  const [rating, setRating] = useState<number | null>(
    experience ? (uid ? (experience.ratings[uid] ?? null) : null) : null
  );
  const [year, setYear] = useState(initialDate.month.slice(0, 4));
  const [monthNumber, setMonthNumber] = useState(initialDate.month.slice(5, 7));
  const [day, setDay] = useState(initialDate.day);
  const [location, setLocation] = useState(experience?.location ?? '');
  const [link, setLink] = useState(experience?.link ?? '');
  const [description, setDescription] = useState(experience?.description ?? '');
  const [notes, setNotes] = useState(experience?.notes ?? '');
  const [showDetails, setShowDetails] = useState(
    !!(experience?.location || experience?.link || experience?.description || experience?.notes)
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Selects instead of <input type="month">, which desktop Safari and Firefox render as a plain text box
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 41 }, (_, i) => String(thisYear + 1 - i));
  const month = year && monthNumber ? `${year}-${monthNumber}` : '';

  const categoryOptions = category && !categories.includes(category) ? [...categories, category] : categories;

  const save = async () => {
    setBusy(true);
    setError('');
    const data: ExperienceInput & { title: string } = {
      status,
      title: title.trim(),
      category,
      location: location.trim(),
      link: link.trim(),
      description: description.trim(),
      notes: notes.trim(),
      ...(status === 'done' && { rating, date: month ? joinExperienceDate(month, day) : legacyDate })
    };
    const result = experience
      ? await updateExperience(groupId, experience.experienceId, data)
      : await createExperience(groupId, data);
    if (result.ok) {
      onSaved(result.data);
    } else {
      setError(result.message);
      setBusy(false);
    }
  };

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={e => {
        e.preventDefault();
        save();
      }}
    >
      <div
        role="radiogroup"
        aria-label="Status"
        className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-canvas p-1"
      >
        {STATUSES.map(option => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={status === option.value}
            onClick={() => setStatus(option.value)}
            className={`cursor-pointer rounded-md py-1.5 text-sm transition-colors ${
              status === option.value ? 'bg-accent-soft font-medium text-link' : 'text-muted hover:text-fg'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <AuthField
        label={status === 'done' ? 'What did you do?' : 'What do you want to try?'}
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder={status === 'done' ? 'Sushi at Kaito' : 'Hot air balloon ride'}
        maxLength={120}
        required
        autoFocus={!experience}
      />

      {categoryOptions.length > 0 && (
        <div>
          <p className="mb-1.5 text-sm font-medium text-fg">Category</p>
          <div className="flex flex-wrap gap-2">
            {categoryOptions.map(option => (
              <Chip
                key={option}
                selected={category === option}
                onClick={() => setCategory(category === option ? '' : option)}
              >
                {option}
              </Chip>
            ))}
          </div>
        </div>
      )}

      {status === 'done' && (
        <>
          <div>
            <p className="mb-1.5 text-sm font-medium text-fg">{shared ? 'Your rating' : 'Rating'}</p>
            <div className="flex items-center gap-3">
              <RatingStars rating={rating} onChange={setRating} size="lg" />
              {rating !== null && (
                <button
                  type="button"
                  onClick={() => setRating(null)}
                  className="cursor-pointer text-xs text-muted hover:text-fg"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-fg">When</legend>
            <div className="grid grid-cols-[1fr_6rem_5.5rem] gap-2">
              <select
                aria-label="Month"
                value={monthNumber}
                onChange={e => setMonthNumber(e.target.value)}
                className={SELECT_CLASS}
              >
                <option value="">Month</option>
                {MONTH_NAMES.map((name, index) => (
                  <option key={name} value={String(index + 1).padStart(2, '0')}>
                    {name}
                  </option>
                ))}
              </select>
              <select aria-label="Year" value={year} onChange={e => setYear(e.target.value)} className={SELECT_CLASS}>
                <option value="">Year</option>
                {years.map(option => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <select
                aria-label="Day"
                value={day}
                onChange={e => setDay(e.target.value)}
                disabled={!month}
                className={SELECT_CLASS}
              >
                <option value="">Day</option>
                {Array.from({ length: 31 }, (_, i) => String(i + 1)).map(option => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </fieldset>
          {legacyDate && !month && (
            <p className="-mt-3 text-xs text-subtle">Currently “{legacyDate}”. Pick a month and year to replace it.</p>
          )}
        </>
      )}

      {showDetails ? (
        <>
          <AuthField
            label="Location"
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="Ann Arbor, MI"
            maxLength={200}
          />
          <AuthField
            label="Link"
            type="url"
            value={link}
            onChange={e => setLink(e.target.value)}
            placeholder="https://"
            maxLength={500}
          />
          <label className="flex flex-col gap-1.5 text-sm font-medium text-fg">
            Description
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              maxLength={2000}
              className={TEXTAREA_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-fg">
            Notes
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="What to order next time, who you went with…"
              className={TEXTAREA_CLASS}
            />
          </label>
        </>
      ) : (
        <button
          type="button"
          onClick={() => setShowDetails(true)}
          className="cursor-pointer self-start text-sm text-link hover:underline"
        >
          + More details (location, link, notes)
        </button>
      )}

      <PrimaryButton disabled={busy || !title.trim()}>
        {experience ? 'Save changes' : status === 'done' ? 'Add experience' : 'Add to wishlist'}
      </PrimaryButton>
      <AuthMessage message={error} isError />
    </form>
  );
};
