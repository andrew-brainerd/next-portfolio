import { DownloadButtons } from '@/components/apps/DownloadButtons';
import { CONDENSATE } from '@/constants/apps';
import type { ReleaseManifest } from '@/types/apps';

// Signed-in users only (condensate spec §21).
export const CondensateLinuxDownload = ({ manifest }: { manifest: ReleaseManifest | null }) =>
  manifest && (
    <div className="mt-4 rounded-2xl border border-line bg-surface p-4">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
        Linux / SteamOS · {manifest.version}
      </h3>
      <DownloadButtons manifest={manifest} platforms={['linux']} appName={CONDENSATE.name} compact />
    </div>
  );
