import Link from 'next/link';
import { getExperienceGroups } from '@/api/keiken';

interface ExperienceGroupsListProps {
  userId: string;
}

export const ExperienceGroupsList = async ({ userId }: ExperienceGroupsListProps) => {
  const experienceGroups = await getExperienceGroups(userId);

  if (!experienceGroups || experienceGroups.length === 0) {
    return <p className="text-muted">No experience groups found.</p>;
  }

  return (
    <div className="grid gap-4">
      {experienceGroups.map(group => (
        <Link
          key={group.experienceGroupId}
          href={`/keiken/${group.experienceGroupId}`}
          className="bg-surface border border-line rounded-lg p-6 hover:border-accent/60 hover:bg-surface-raised transition-colors block"
        >
          <h2 className="text-2xl font-semibold mb-2">{group.name}</h2>
          <p className="text-muted mb-4">{group.description}</p>
          <div className="text-sm text-muted">
            <p>Created: {new Date(group.createdAt).toLocaleDateString()}</p>
            <p>Updated: {new Date(group.updatedAt).toLocaleDateString()}</p>
          </div>
        </Link>
      ))}
    </div>
  );
};
