import { RatingStars } from '@/components/keiken/RatingStars';
import type { Experience } from '@/types/keiken';
import { formatExperienceDate } from '@/utils/keiken';

interface ExperienceCardProps {
  experience: Experience;
  onOpen: () => void;
}

export const ExperienceCard = ({ experience, onOpen }: ExperienceCardProps) => {
  const cover = experience.photos?.[0];
  const meta = [experience.date && formatExperienceDate(experience.date), experience.location]
    .filter(Boolean)
    .join(' · ');

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-xl border border-line bg-surface text-left transition-colors hover:border-link/60 hover:bg-surface-raised focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      {cover && (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-raised">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cover.url}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {experience.photos.length > 1 && (
            <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">
              {experience.photos.length} photos
            </span>
          )}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-4">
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
      </div>
    </button>
  );
};
