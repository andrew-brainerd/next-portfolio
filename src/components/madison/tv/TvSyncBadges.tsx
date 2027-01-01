import type { ReactNode } from 'react';

import type { AnyTv } from '@/types/madisonTv';

interface BadgeProps {
  name: string;
  children: ReactNode;
}

const Badge = ({ name, children }: BadgeProps) => (
  <span
    title={name}
    className="inline-flex h-6 items-center gap-1.5 rounded border border-line bg-surface-raised px-2 text-xs whitespace-nowrap text-fg"
  >
    <span className="sr-only">{name}</span>
    <span aria-hidden className="contents">
      {children}
    </span>
  </span>
);

// The FreeSync wordmark, from commons.wikimedia.org/wiki/File:AMD_FreeSync_logo_2024.svg
const FreeSyncMark = () => (
  <svg viewBox="0 68.75 222.42 39.23" fill="currentColor" className="h-3 w-auto translate-y-px">
    <path d="M30.53,68.75v4.36H4.37v8.72h26.16v4.36H4.37v13.08H0.01V68.75H30.53z" />
    <path d="M35.37,77.47h4.36v4.36c0-2.4,1.96-4.36,4.36-4.36h8.68v4.36H39.73v17.44h-4.36V77.47z" />
    <path d="M77.39,90.55H59.95v2.75c0,0.87,0.74,1.61,1.61,1.61h13.65v4.36H61.57c-3.31,0-5.97-2.66-5.97-5.97v-9.85c0-3.31,2.66-5.97,5.97-5.97h9.85c3.31,0,5.97,2.66,5.97,5.97V90.55z M61.57,81.83c-0.87,0-1.61,0.74-1.61,1.61v2.75h13.08v-2.75c0-0.87-0.74-1.61-1.61-1.61H61.57z" />
    <path d="M104.64,90.55H87.2v2.75c0,0.87,0.74,1.61,1.61,1.61h13.65v4.36H88.81c-3.31,0-5.97-2.66-5.97-5.97v-9.85c0-3.31,2.66-5.97,5.97-5.97h9.85c3.31,0,5.97,2.66,5.97,5.97V90.55z M88.81,81.83c-0.87,0-1.61,0.74-1.61,1.61v2.75h13.08v-2.75c0-0.87-0.74-1.61-1.61-1.61H88.81z" />
    <path d="M113.36,80.21c0,0.87,0.74,1.61,1.61,1.61h18.57c3.31,0,5.97,2.66,5.97,5.97v5.49c0,3.31-2.66,5.97-5.97,5.97h-23.45v-4.36h23.45c0.87,0,1.61-0.74,1.61-1.61V87.8c0-0.87-0.74-1.61-1.61-1.61h-18.57c-3.31,0-5.97-2.66-5.97-5.97v-5.49c0-3.31,2.66-5.97,5.97-5.97h23.45v4.36h-23.45c-0.87,0-1.61,0.74-1.61,1.61V80.21z" />
    <path d="M161.96,77.47h4.36v24.54c0,3.31-2.66,5.97-5.97,5.97H146.7v-4.36h13.65c0.87,0,1.61-0.74,1.61-1.61v-2.75H150.5c-3.31,0-5.97-2.7-5.97-5.97V77.47h4.36v15.82c0,0.87,0.74,1.61,1.61,1.61h11.47V77.47z" />
    <path d="M188.51,77.51c3.31,0,6.02,2.62,6.02,5.93v15.82h-4.36V83.44c0-0.87-0.78-1.61-1.66-1.61h-11.42v17.39h-4.36V77.47h4.36v4.36c0-2.4,1.96-4.32,4.36-4.32H188.51z" />
    <path d="M204.99,93.29c0,0.87,0.7,1.61,1.61,1.61h15.82v4.36h-15.87c-3.27,0-5.93-2.66-5.93-5.97v-9.85c0-3.31,2.66-5.97,5.93-5.97h15.87v4.36H206.6c-0.92,0-1.61,0.74-1.61,1.61V93.29z" />
  </svg>
);

interface TvSyncBadgesProps {
  tv: AnyTv;
  // Leaves the FreeSync level to the badge's title
  compact?: boolean;
  className?: string;
}

export const TvSyncBadges = ({ tv: { freeSync, gSync }, compact = false, className = '' }: TvSyncBadgesProps) =>
  freeSync || gSync ? (
    <span className={`flex flex-wrap gap-1.5 ${className}`}>
      {freeSync && (
        <Badge name={`AMD ${freeSync}`}>
          <FreeSyncMark />
          {!compact && freeSync.replace(/^FreeSync ?/, '')}
        </Badge>
      )}
      {gSync && (
        <Badge name="Works with NVIDIA G-SYNC">
          <span className="font-bold tracking-wide">G-SYNC</span>
        </Badge>
      )}
    </span>
  ) : null;
