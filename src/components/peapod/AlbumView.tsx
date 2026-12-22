'use client';

import { useState, useEffect } from 'react';
import { getAlbumDetails } from '@/api/spotifyClient';
import type { SpotifyTrack } from '@/types/peapod';
import { Track } from './Track';
import { BackIcon, PlusIcon, HeartIcon } from './Icons';

interface AlbumData {
  album: { id: string; name: string; artists: { name: string }[]; images: { url: string }[]; release_date: string };
  tracks: SpotifyTrack[];
}

interface AlbumViewProps {
  albumId: string;
  favoriteTrackIds: Set<string>;
  onBack: () => void;
  onAddToQueue: (track: SpotifyTrack) => void;
  onToggleFavorite: (track: SpotifyTrack) => void;
}

export const AlbumView = ({ albumId, favoriteTrackIds, onBack, onAddToQueue, onToggleFavorite }: AlbumViewProps) => {
  const [data, setData] = useState<AlbumData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setIsLoading(true);
      const found = await getAlbumDetails(albumId).catch(() => null);
      if (!active) return;
      setData(found);
      setIsLoading(false);
    };
    void load();
    return () => {
      active = false;
    };
  }, [albumId]);

  if (isLoading) {
    return <div className="text-muted text-center py-8">Loading album...</div>;
  }

  if (!data) {
    return <div className="text-muted text-center py-8">Album not found</div>;
  }

  const { album, tracks } = data;
  const albumImage = album.images?.[1]?.url || album.images?.[0]?.url;
  const artistNames = album.artists?.map(a => a.name).join(', ');
  const year = album.release_date?.split('-')[0];

  return (
    <div className="pb-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={onBack}
          className="text-muted hover:text-fg transition-colors cursor-pointer"
          type="button"
          aria-label="Back"
        >
          <BackIcon size="w-5 h-5" />
        </button>
        {albumImage && <img className="w-14 h-14 rounded object-cover" src={albumImage} alt="" width={56} height={56} />}
        <div className="min-w-0">
          <div className="text-lg font-bold truncate">{album.name}</div>
          <div className="text-xs text-muted truncate">
            {artistNames}
            {year && ` \u00B7 ${year}`}
          </div>
        </div>
      </div>

      {/* Tracks */}
      {tracks.map((track, i) => (
        <div key={track.uri || i} className="group flex items-center">
          <div className="text-xs text-subtle w-8 text-right pr-3 flex-shrink-0">{i + 1}</div>
          <div className="flex-1 min-w-0">
            <Track name={track.name} artists={track.artists} />
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity pr-2">
            <button
              onClick={() => onAddToQueue(track)}
              className="text-muted hover:text-link transition-colors cursor-pointer p-2"
              type="button"
              aria-label="Add to queue"
              title="Add to Queue"
            >
              <PlusIcon />
            </button>
            <button
              onClick={() => onToggleFavorite(track)}
              className={`transition-colors cursor-pointer p-2 ${favoriteTrackIds.has(track.uri) ? 'text-danger' : 'text-muted hover:text-danger'}`}
              type="button"
              aria-label={favoriteTrackIds.has(track.uri) ? 'Remove from favorites' : 'Add to favorites'}
              title={favoriteTrackIds.has(track.uri) ? 'Remove from Favorites' : 'Add to Favorites'}
            >
              <HeartIcon fill={favoriteTrackIds.has(track.uri) ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
