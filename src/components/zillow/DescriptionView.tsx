import type { ZillowDescriptionKind, ZillowProperty, ZillowTagColor, ZillowTagIcon } from '@/types/zillow';
import { TagIcon, tagColorClass } from '@/components/zillow/ListingTags';
import { groupDescription, hasListingValue } from '@/utils/zillow';

interface DescriptionViewProps {
  property: ZillowProperty;
}

const GROUPS: Record<ZillowDescriptionKind, { title: string; icon: ZillowTagIcon; color: ZillowTagColor }> = {
  costs: { title: 'Costs & utilities', icon: 'lease', color: 'emerald' },
  rules: { title: 'Rules & lease', icon: 'paw', color: 'amber' },
  inside: { title: 'Inside', icon: 'home', color: 'violet' },
  outside: { title: 'Outside', icon: 'tree', color: 'emerald' },
  location: { title: 'Location', icon: 'bus', color: 'sky' }
};

export const DescriptionView = ({ property }: DescriptionViewProps) => {
  if (!hasListingValue(property.description)) return null;
  const groups = groupDescription(property.descriptionSummary?.points);
  const original = <p className="whitespace-pre-line text-fg">{property.description}</p>;

  return (
    <section>
      <h2 className="mb-3 font-oswald text-2xl text-fg">Description</h2>
      {groups.length > 0 ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {groups.map(group => {
              const { title, icon, color } = GROUPS[group.kind];
              return (
                <div key={group.kind} className="rounded-xl border border-line bg-surface p-4">
                  <h3 className="mb-2 flex items-center gap-2 font-semibold text-fg">
                    <span className={`rounded-full p-1.5 ${tagColorClass(color)}`}>
                      <TagIcon icon={icon} />
                    </span>
                    {title}
                  </h3>
                  <ul className="list-disc space-y-1 pl-5 text-fg marker:text-subtle">
                    {group.points.map(point => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <details className="group mt-3">
            <summary className="cursor-pointer list-none text-sm font-semibold text-link hover:underline [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">Read the original listing</span>
              <span className="hidden group-open:inline">Hide the original listing</span>
            </summary>
            <div className="mt-3">{original}</div>
          </details>
        </>
      ) : (
        original
      )}
    </section>
  );
};
