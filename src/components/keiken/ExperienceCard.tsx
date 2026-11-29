import { RatingStars } from '@/components/keiken/RatingStars';
import type { Experience } from '@/types/keiken';
import { formatExperienceDate } from '@/utils/keiken';

interface ExperienceCardProps {
  experience: Experience;
  onOpen: () => void;
}

export const ExperienceCard = ({ experience, onOpen }: ExperienceCardProps) => {
  const meta = [experience.date && formatExperienceDate(experience.date), experience.location]
    .filter(Boolean)
    .join(' · ');

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex h-full w-full cursor-pointer flex-col gap-2 rounded-xl border border-line bg-surface p-4 text-left transition-colors hover:border-link/60 hover:bg-surface-raised focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-oswald text-lg leading-tight text-fg group-hover:text-link">{experience.title}</h3>
        {experience.category && (
          <span className="shrink-0 rounded-full bg-surface-raised px-2 py-0.5 text-xs text-muted group-hover:bg-surface">
            {experience.category}
          </span>
        )}
      </div>
      {experience.rating !== null && <RatingStars rating={experience.rating} readonly size="sm" />}
      {meta && <p className="text-sm text-muted">{meta}</p>}
      {(experience.notes || experience.description) && (
        <p className="line-clamp-2 text-sm text-subtle">{experience.notes || experience.description}</p>
      )}
    </button>
  );
};
