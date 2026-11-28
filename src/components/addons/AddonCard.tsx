import { AddonLogo } from '@/components/addons/AddonLogo';
import { formatReleaseDate } from '@/utils/apps';
import { formatDownloads } from '@/utils/addons';
import type { CurseForgeAddon } from '@/types/addons';

interface AddonCardProps {
  addon: CurseForgeAddon;
}

export const AddonCard = ({ addon }: AddonCardProps) => {
  const updated = formatReleaseDate(addon.updatedAt);

  return (
    <a
      href={addon.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-accent/50 hover:bg-surface-raised focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      <div className="flex items-center gap-4">
        <AddonLogo name={addon.name} src={addon.logoUrl} />
        <div className="min-w-0">
          <h3 className="font-semibold text-fg group-hover:text-link">{addon.name}</h3>
          <p className="text-sm text-muted">{formatDownloads(addon.downloads)}</p>
        </div>
      </div>
      <p className="flex-1 text-sm text-muted">{addon.summary}</p>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>
          {addon.latestVersion && <>Latest {addon.latestVersion}</>}
          {addon.latestVersion && updated && ' · '}
          {updated && <>Updated {updated}</>}
        </span>
        <span className="font-medium text-link">
          View on CurseForge <span aria-hidden="true">→</span>
        </span>
      </div>
    </a>
  );
};
