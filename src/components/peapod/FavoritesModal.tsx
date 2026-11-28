'use client';

import { useState, useEffect } from 'react';
import { getFavorites, removeFavorite } from '@/api/peapod';
import { Modal } from './Modal';
import { CloseIcon, PlusIcon } from './Icons';
import type { PodFavorite, SpotifyTrack } from '@/types/peapod';

interface FavoritesModalProps {
  isOpen: boolean;
  podId: string;
  onClose: () => void;
  onAddToQueue: (track: SpotifyTrack) => void;
  onBulkAddToQueue: (tracks: SpotifyTrack[]) => void;
}

export const FavoritesModal = ({
  isOpen,
  podId,
  onClose,
  onAddToQueue,
  onBulkAddToQueue
}: FavoritesModalProps) => {
  const [favorites, setFavorites] = useState<PodFavorite[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const timeout = setTimeout(() => {
      setIsLoading(true);
      getFavorites(podId)
        .then(data => setFavorites(data?.items || []))
        .finally(() => setIsLoading(false));
    }, 0);
    return () => clearTimeout(timeout);
  }, [isOpen, podId]);

  const handleRemove = async (trackId: string) => {
    await removeFavorite(podId, trackId);
    setFavorites(prev => prev.filter(f => f.trackId !== trackId));
  };

  const handleQueueAll = () => {
    onClose();
    setTimeout(() => {
      onBulkAddToQueue(favorites.map(fav => fav.track));
    }, 200);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="bg-surface-raised rounded-xl p-6 max-w-md w-[90%] max-h-[70vh] flex flex-col">
        <div className="text-xl mb-4 text-center">Favorites</div>
        {isLoading ? (
          <div className="text-muted text-center py-8">Loading...</div>
        ) : favorites.length === 0 ? (
          <div className="text-muted text-center py-8">No favorites yet</div>
        ) : (
          <>
            <button
              onClick={handleQueueAll}
              className="flex items-center justify-center gap-2 w-full bg-accent hover:bg-accent-hover text-on-accent text-sm py-2 rounded-md mb-3 cursor-pointer transition-colors"
              type="button"
            >
              <PlusIcon size="w-4 h-4" />
              Queue All Favorites
            </button>
            <div className="overflow-y-auto flex-1">
              {favorites.map(fav => (
                <div
                  key={fav.trackId}
                  className="group flex items-center gap-3 py-2.5 border-b border-line last:border-b-0"
                >
                  {fav.track.album?.images?.[2]?.url && (
                    <img
                      className="w-10 h-10 rounded flex-shrink-0 object-cover"
                      src={fav.track.album.images[2].url}
                      alt=""
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{fav.track.name}</div>
                    {fav.track.artists?.[0]?.name && (
                      <div className="text-xs text-muted truncate">
                        {fav.track.artists.map(a => a.name).join(', ')}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onAddToQueue(fav.track)}
                      className="text-muted hover:text-link transition-colors cursor-pointer p-2 opacity-0 group-hover:opacity-100"
                      type="button"
                      aria-label="Add to queue"
                    >
                      <PlusIcon size="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleRemove(fav.trackId)}
                      className="text-danger hover:text-danger transition-colors cursor-pointer flex-shrink-0 p-2 opacity-0 group-hover:opacity-100"
                      type="button"
                      aria-label="Remove favorite"
                    >
                      <CloseIcon size="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};
