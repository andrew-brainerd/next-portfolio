'use client';

import { parseYouTubeVideoId, youTubeThumbnail } from '@/utils/buzzed';

interface VideoLinkInputProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
}

export const VideoLinkInput = ({ value, onChange, id = 'video' }: VideoLinkInputProps) => {
  const trimmed = value.trim();
  const videoId = parseYouTubeVideoId(trimmed);
  const invalid = trimmed.length > 0 && !videoId;

  return (
    <div>
      <input
        id={id}
        type="url"
        inputMode="url"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="https://youtube.com/watch?v=…"
        className={`w-full rounded-md border bg-surface px-3 py-2 text-base text-fg placeholder:text-subtle focus:outline-none ${
          invalid ? 'border-danger focus:border-danger' : 'border-line focus:border-focus'
        }`}
      />

      {invalid && <p className="mt-1 text-xs text-danger">That doesn’t look like a YouTube link.</p>}

      {videoId && (
        <div className="mt-3 flex items-center gap-3 rounded-md border border-line bg-surface p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={youTubeThumbnail(videoId)}
            alt=""
            className="h-12 w-20 shrink-0 rounded object-cover"
          />
          <div className="min-w-0">
            <p className="text-sm text-fg">Video ready</p>
            <p className="truncate font-mono text-xs text-subtle">{videoId}</p>
          </div>
        </div>
      )}
    </div>
  );
};
