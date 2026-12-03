import type { ZillowTag, ZillowTagColor, ZillowTagIcon } from '@/types/zillow';

interface ListingTagsProps {
  tags: ZillowTag[];
  size?: 'md' | 'sm';
}

const COLORS: Record<ZillowTagColor, string> = {
  emerald: 'bg-tag-emerald/15 text-tag-emerald',
  sky: 'bg-tag-sky/15 text-tag-sky',
  violet: 'bg-tag-violet/15 text-tag-violet',
  amber: 'bg-tag-amber/15 text-tag-amber',
  rose: 'bg-tag-rose/15 text-tag-rose',
  danger: 'bg-danger/10 text-danger'
};

const ICON_PATHS: Record<ZillowTagIcon, string> = {
  calendar: 'M8 3v3m8-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
  paw: 'M12 14c-2.5 0-5 2.2-5 4.2 0 1.1.9 1.8 2 1.8 1.2 0 2-.6 3-.6s1.8.6 3 .6c1.1 0 2-.7 2-1.8 0-2-2.5-4.2-5-4.2zM6.5 11.5a1.5 2 0 1 0 0-.01M17.5 11.5a1.5 2 0 1 0 0-.01M9.5 7a1.5 2 0 1 0 0-.01M14.5 7a1.5 2 0 1 0 0-.01',
  washer:
    'M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM4 7h16M12 18a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  car: 'M5 17h14M5 17a2 2 0 1 0 4 0m-4 0a2 2 0 1 1 4 0m6 0a2 2 0 1 0 4 0m-4 0a2 2 0 1 1 4 0M3 17v-4l2-5a2 2 0 0 1 1.9-1.4h10.2A2 2 0 0 1 19 8l2 5v4M3 13h18',
  snowflake: 'M12 2v20M4.9 7l14.2 10M4.9 17L19.1 7M9 4l3 2 3-2M9 20l3-2 3 2',
  flame:
    'M12 21c-3.9 0-6-2.6-6-5.6 0-3.4 3-5.4 3.6-9.4 2 1.3 3.2 3.2 3.4 5 .9-.7 1.5-1.8 1.6-3 1.7 1.6 3.4 4.4 3.4 7.4 0 3-2.1 5.6-6 5.6z',
  lease: 'M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5M9 13h6M9 17h6',
  sparkle:
    'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z',
  home: 'M3 11l9-7 9 7M5 9.5V20h5v-6h4v6h5V9.5',
  tree: 'M12 22v-6M12 2l6 9h-3l4 5H5l4-5H6l6-9z',
  bus: 'M6 18v2m12-2v2M5 4h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM4 11h16M8 15h.01M16 15h.01',
  ban: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM5.6 5.6l12.8 12.8'
};

interface TagIconProps {
  icon: ZillowTagIcon;
  className?: string;
}

export const TagIcon = ({ icon, className = 'h-4 w-4' }: TagIconProps) => (
  <svg
    className={`${className} shrink-0`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d={ICON_PATHS[icon]} />
  </svg>
);

export const tagColorClass = (color: ZillowTagColor): string => COLORS[color];

const SIZES = {
  md: { list: 'gap-2', tag: 'gap-1.5 px-3 py-1 text-sm', icon: 'h-4 w-4' },
  sm: { list: 'gap-1.5', tag: 'gap-1 px-2 py-0.5 text-xs', icon: 'h-3.5 w-3.5' }
};

export const ListingTags = ({ tags, size = 'md' }: ListingTagsProps) =>
  tags.length > 0 ? (
    <ul className={`flex flex-wrap ${SIZES[size].list}`}>
      {tags.map(tag => (
        <li
          key={tag.label}
          className={`inline-flex items-center rounded-full font-semibold ${SIZES[size].tag} ${COLORS[tag.color]}`}
        >
          <TagIcon icon={tag.icon} className={SIZES[size].icon} />
          {tag.label}
        </li>
      ))}
    </ul>
  ) : null;
