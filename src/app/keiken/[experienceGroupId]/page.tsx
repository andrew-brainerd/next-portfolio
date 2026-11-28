import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getExperienceGroup, getExperiences } from '@/api/keiken';
import { TOKEN_COOKIE, USER_COOKIE } from '@/constants/authentication';
import { KEIKEN_ROUTE, LOGIN_ROUTE } from '@/constants/routes';
import { CreateExperienceForm } from '@/components/keiken/CreateExperienceForm';
import { ExperienceGroupSettings } from '@/components/keiken/ExperienceGroupSettings';
import { RatingStars } from '@/components/keiken/RatingStars';

interface ExperienceGroupPageProps {
  params: Promise<{
    experienceGroupId: string;
  }>;
}

export default async function ExperienceGroupPage({ params }: ExperienceGroupPageProps) {
  const { experienceGroupId } = await params;
  const cookieJar = await cookies();
  const token = cookieJar.get(TOKEN_COOKIE)?.value;
  const userId = cookieJar.get(USER_COOKIE)?.value;

  if (!token || !userId) {
    redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(`${KEIKEN_ROUTE}/${experienceGroupId}`)}`);
  }

  const [experienceGroup, experiences] = await Promise.all([
    getExperienceGroup(experienceGroupId),
    getExperiences(experienceGroupId)
  ]);

  if (!experienceGroup) {
    return (
      <div className="container mx-auto p-6">
        <Link href="/keiken" className="text-link hover:opacity-80 mb-4 inline-block">
          &larr; Back to Experience Groups
        </Link>
        <p className="text-fg text-xl">Experience group not found.</p>
      </div>
    );
  }

  const categories = experienceGroup.categories || [];

  return (
    <div className="container mx-auto p-6">
      <Link href="/keiken" className="text-link hover:opacity-80 mb-4 inline-block">
        &larr; Back to Experience Groups
      </Link>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold">{experienceGroup.name}</h1>
          <p className="text-muted mt-2">{experienceGroup.description}</p>
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {categories.map(category => (
                <span key={category} className="px-2 py-1 bg-accent-soft rounded-full text-xs text-link">
                  {category}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <ExperienceGroupSettings experienceGroupId={experienceGroupId} categories={categories} />
          <CreateExperienceForm experienceGroupId={experienceGroupId} userId={userId} categories={categories} />
        </div>
      </div>

      {!experiences || experiences.length === 0 ? (
        <p className="text-muted">No experiences found in this group.</p>
      ) : (
        <div className="grid gap-4">
          {experiences.map(experience => (
            <div
              key={experience.experienceId}
              className="bg-surface border border-line rounded-lg p-6 hover:border-accent/60 hover:bg-surface-raised transition-colors"
            >
              <div className="flex justify-between items-start mb-2">
                <h2 className="text-xl font-semibold">{experience.title}</h2>
                {experience.rating !== null && <RatingStars rating={experience.rating} readonly size="sm" />}
              </div>
              {experience.category && (
                <span className="inline-block px-2 py-1 bg-accent-soft text-link rounded-full text-xs mb-2">
                  {experience.category}
                </span>
              )}
              {experience.description && <p className="text-muted mb-2">{experience.description}</p>}
              <div className="flex flex-wrap gap-4 text-sm text-muted">
                {experience.date && <p>Date: {experience.date}</p>}
                {experience.location && <p>Location: {experience.location}</p>}
              </div>
              {experience.notes && <p className="text-muted mt-2 text-sm italic">{experience.notes}</p>}
              <div className="text-xs text-subtle mt-4">
                <p>Created: {new Date(experience.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
