import type { ZillowFavorite } from '@/types/zillow';

interface FavoriteTagsProps {
  tags: ZillowFavorite[];
  size?: 'md' | 'sm';
}

// One color for every favorite, unlike any listing tag
export const FAVORITE_TAG_COLOR = 'bg-tag-favorite/15 text-tag-favorite';

const SIZES = {
  md: { list: 'gap-2', tag: 'gap-1.5 px-3 py-1 text-sm' },
  sm: { list: 'gap-1.5', tag: 'gap-1 px-2 py-0.5 text-xs' }
};

interface HeartIconProps {
  className?: string;
}

export const HeartIcon = ({ className = 'h-3.5 w-3.5' }: HeartIconProps) => (
  <svg className={`${className} shrink-0`} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3.1 4.5 6.8 4.5c2.1 0 3.6 1.1 5.2 3 1.6-1.9 3.1-3 5.2-3 3.7 0 5.9 3.7 4.4 7.2C19.5 16.4 12 21 12 21z" />
  </svg>
);

interface FavoriteTagProps {
  tag: ZillowFavorite;
  size?: 'md' | 'sm';
}

export const FavoriteTag = ({ tag, size = 'md' }: FavoriteTagProps) => (
  <span
    className={`inline-flex items-center rounded-full font-semibold ${SIZES[size].tag} ${FAVORITE_TAG_COLOR}`}
  >
    <HeartIcon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
    {tag.label}
  </span>
);

export const FavoriteTags = ({ tags, size = 'md' }: FavoriteTagsProps) =>
  tags.length > 0 ? (
    <ul aria-label="Our favorite things" className={`flex flex-wrap ${SIZES[size].list}`}>
      {tags.map(tag => (
        <li key={tag.label}>
          <FavoriteTag tag={tag} size={size} />
        </li>
      ))}
    </ul>
  ) : null;
