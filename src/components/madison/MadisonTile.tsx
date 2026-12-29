import Link from 'next/link';
import type { ReactNode } from 'react';

interface MadisonTileProps {
  href: string;
  title: string;
  summary: string;
  // Shown above the text, edge to edge
  picture?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** One section of /madison. The title's link covers the whole tile; links in the children sit above it. */
export const MadisonTile = ({ href, title, summary, picture, children, className = '' }: MadisonTileProps) => (
  <section
    className={`group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-surface transition-colors hover:border-accent ${className}`}
  >
    {picture}
    <div className="flex flex-1 flex-col p-5 sm:p-6">
      <h2 className="font-oswald text-3xl text-fg">
        <Link
          href={href}
          className="after:absolute after:inset-0 after:rounded-3xl focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-focus focus-visible:after:ring-inset"
        >
          {title}{' '}
          <span aria-hidden className="inline-block text-link transition-transform group-hover:translate-x-1">
            →
          </span>
        </Link>
      </h2>
      <p className="mt-1 text-muted">{summary}</p>
      {children}
    </div>
  </section>
);
