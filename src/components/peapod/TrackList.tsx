'use client';

import { useState, useEffect } from 'react';
import { useSpotifyAuth } from '@/hooks/usePeapod';
import { searchSpotify } from '@/api/spotifyClient';
import type { SpotifyTrack, SearchResult } from '@/types/peapod';
import { getAlbumArtUrl, formatArtistNames, buildSearchResults } from '@/utils/peapod';
import { Track } from './Track';
import { Modal } from './Modal';
import { HeartIcon, PlayIcon, PersonIcon, DiscIcon } from './Icons';

interface TrackListProps {
  searchText?: string;
  onArtistSelect?: (artistId: string) => void;
  onAlbumSelect?: (albumId: string) => void;
  onAddToQueue: (track: SpotifyTrack) => void;
  onPlayTrack: (track: SpotifyTrack) => void;
  onAddFavorite: (track: SpotifyTrack) => void;
  onActionComplete?: () => void;
}

export const TrackList = ({
  searchText = '',
  onArtistSelect,
  onAlbumSelect,
  onAddToQueue,
  onPlayTrack,
  onAddFavorite,
  onActionComplete
}: TrackListProps) => {
  const hasToken = useSpotifyAuth(s => !!s.accessToken);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<SpotifyTrack | null>(null);

  // Only the newest search may fill the list; slower answers to earlier ones are dropped.
  useEffect(() => {
    let active = true;
    const search = async () => {
      if (!searchText || !hasToken) return;
      setIsLoading(true);
      const data = await searchSpotify(searchText).catch(() => null);
      if (!active) return;
      setResults(data ? buildSearchResults(data, searchText) : []);
      setIsLoading(false);
    };
    const timeout = setTimeout(search, 500);
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [searchText, hasToken]);

  const act = (action: (track: SpotifyTrack) => void) => () => {
    if (!selectedTrack) return;
    action(selectedTrack);
    setSelectedTrack(null);
    onActionComplete?.();
  };

  const handleGoToArtist = () => {
    const artistId = selectedTrack?.artists?.[0]?.id;
    if (artistId && onArtistSelect) {
      onArtistSelect(artistId);
    }
    setSelectedTrack(null);
    onActionComplete?.();
  };

  const handleGoToAlbum = () => {
    const albumId = selectedTrack?.album?.id;
    if (albumId && onAlbumSelect) {
      onAlbumSelect(albumId);
    }
    setSelectedTrack(null);
    onActionComplete?.();
  };

  if (isLoading || !hasToken) {
    return <div className="text-sm py-4 text-center text-muted">Loading...</div>;
  }

  if (results.length === 0) return null;

  const actions = [
    {
      label: 'Add to Queue',
      onClick: act(onAddToQueue),
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="8" y1="6" x2="21" y2="6" />
          <line x1="8" y1="12" x2="21" y2="12" />
          <line x1="8" y1="18" x2="21" y2="18" />
          <line x1="3" y1="6" x2="3.01" y2="6" />
          <line x1="3" y1="12" x2="3.01" y2="12" />
          <line x1="3" y1="18" x2="3.01" y2="18" />
        </svg>
      )
    },
    {
      label: 'Add to Favorites',
      onClick: act(onAddFavorite),
      icon: <HeartIcon size="w-5 h-5" />
    },
    {
      label: 'Play Now',
      onClick: act(onPlayTrack),
      icon: <PlayIcon size="w-5 h-5" />
    },
    {
      label: 'Go to Artist',
      onClick: handleGoToArtist,
      icon: <PersonIcon size="w-5 h-5" />
    },
    {
      label: 'Go to Album',
      onClick: handleGoToAlbum,
      icon: <DiscIcon size="w-5 h-5" />
    }
  ];

  return (
    <div className="w-full py-1">
      {results.map((result, i) => {
        if (result.type === 'artist') {
          const artist = result.data;
          return (
            <button
              key={`artist-${artist.id}`}
              onClick={() => {
                onArtistSelect?.(artist.id);
                onActionComplete?.();
              }}
              className="flex items-center gap-3 w-full px-3 py-2.5 text-left hover:bg-line transition-colors cursor-pointer"
              type="button"
            >
              {artist.images?.[2]?.url ? (
                <img className="w-10 h-10 rounded-full flex-shrink-0 object-cover" src={artist.images[2].url} alt="" width={40} height={40} />
              ) : (
                <div className="w-10 h-10 rounded-full flex-shrink-0 bg-surface-raised flex items-center justify-center text-subtle">
                  <PersonIcon size="w-5 h-5" />
                </div>
              )}
              <div className="min-w-0">
                <div className="text-sm font-medium truncate">{artist.name}</div>
                <div className="text-xs text-subtle">Artist</div>
              </div>
            </button>
          );
        }

        if (result.type === 'album') {
          const album = result.data;
          return (
            <button
              key={`album-${album.id}`}
              onClick={() => {
                onAlbumSelect?.(album.id);
                onActionComplete?.();
              }}
              className="flex items-center gap-3 w-full px-3 py-2.5 text-left hover:bg-line transition-colors cursor-pointer"
              type="button"
            >
              {album.images?.[2]?.url ? (
                <img className="w-10 h-10 rounded flex-shrink-0 object-cover" src={album.images[2].url} alt="" width={40} height={40} />
              ) : (
                <div className="w-10 h-10 rounded flex-shrink-0 bg-surface-raised flex items-center justify-center text-subtle">
                  <DiscIcon size="w-5 h-5" />
                </div>
              )}
              <div className="min-w-0">
                <div className="text-sm font-medium truncate">{album.name}</div>
                <div className="text-xs text-muted truncate">
                  {formatArtistNames(album.artists)} <span className="text-subtle">· Album</span>
                </div>
              </div>
            </button>
          );
        }

        const track = result.data;
        return (
          <Track
            key={`track-${track.uri || i}`}
            onClick={() => setSelectedTrack(track)}
            name={track.name}
            artists={track.artists}
            albumArt={getAlbumArtUrl(track)}
            className={selectedTrack?.uri === track.uri ? '!bg-surface-raised' : ''}
          />
        );
      })}

      <Modal isOpen={!!selectedTrack} onClose={() => setSelectedTrack(null)}>
        <div className="bg-surface-raised rounded-xl overflow-hidden max-w-sm w-[90%]">
          {selectedTrack && (
            <>
              <div className="flex items-center gap-3 p-4 border-b border-line">
                {selectedTrack.album?.images?.[2]?.url && (
                  <img
                    className="w-12 h-12 rounded flex-shrink-0 object-cover"
                    src={selectedTrack.album.images[2].url}
                    alt=""
                  />
                )}
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{selectedTrack.name}</div>
                  <div className="text-xs text-muted truncate">{formatArtistNames(selectedTrack.artists)}</div>
                </div>
              </div>
              <div className="py-1">
                {actions.map(action => (
                  <button
                    key={action.label}
                    onClick={action.onClick}
                    className="flex items-center gap-3 w-full px-4 py-3 text-sm text-fg hover:bg-line transition-colors cursor-pointer"
                    type="button"
                  >
                    <span className="text-muted">{action.icon}</span>
                    {action.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
};
