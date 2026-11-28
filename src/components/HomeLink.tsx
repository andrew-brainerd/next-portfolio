import Link from 'next/link';
import type { HomeLinkItem } from '@/types/home';
import { opensInNewTab } from '@/utils/home';

type HomeLinkProps = HomeLinkItem;

const CARD_CLASS =
  'group flex h-full items-center gap-4 rounded-2xl border border-line bg-surface/80 p-4 shadow-sm backdrop-blur-sm transition duration-300 hover:border-accent/60 motion-safe:hover:-translate-y-0.5 focus:outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-canvas';

export const HomeLink = ({ name, description, path, Icon }: HomeLinkProps) => {
  const newTab = opensInNewTab(path);

  const content = (
    <>
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-surface-raised transition-colors duration-300 group-hover:bg-accent-soft group-focus-visible:bg-accent-soft">
        <Icon className="h-9 w-9 fill-fg" aria-hidden="true" />
      </span>
      <span className="min-w-0 text-left">
        <span className="block font-semibold text-fg">
          {name}
          {newTab && (
            <svg
              viewBox="0 0 12 12"
              className="ml-1 inline h-3 w-3 align-baseline text-subtle"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M3.5 8.5l5-5M4.5 3.5h4v4" />
            </svg>
          )}
        </span>
        <span className="block text-sm text-muted">{description}</span>
        {newTab && <span className="sr-only"> (opens in a new tab)</span>}
      </span>
    </>
  );

  if (path.startsWith('/')) {
    return (
      <Link className={CARD_CLASS} href={path}>
        {content}
      </Link>
    );
  }

  return (
    <a
      className={CARD_CLASS}
      href={path}
      {...(newTab && { target: '_blank', rel: 'noopener noreferrer' })}
    >
      {content}
    </a>
  );
};
