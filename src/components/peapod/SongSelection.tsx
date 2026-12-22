'use client';

import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { SpotifyTrack } from '@/types/peapod';
import { SearchBar } from './SearchBar';
import { TrackList } from './TrackList';

interface SongSelectionProps {
  onArtistSelect?: (artistId: string) => void;
  onAlbumSelect?: (albumId: string) => void;
  onAddToQueue: (track: SpotifyTrack) => void;
  onPlayTrack: (track: SpotifyTrack) => void;
  onAddFavorite: (track: SpotifyTrack) => void;
}

export const SongSelection = ({
  onArtistSelect,
  onAlbumSelect,
  onAddToQueue,
  onPlayTrack,
  onAddFavorite
}: SongSelectionProps) => {
  const [searchText, setSearchText] = useState('');
  const [isResultsOpen, setIsResultsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsResultsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <SearchBar
        searchText={searchText}
        onSearchTextChange={text => {
          setSearchText(text);
          setIsResultsOpen(!!text);
        }}
      />
      <AnimatePresence>
        {isResultsOpen && searchText && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.15 }}
            className="bg-surface border border-line rounded-md left-0 max-h-96 overflow-y-auto absolute right-0 top-full z-10"
          >
            <TrackList
              searchText={searchText}
              onArtistSelect={onArtistSelect}
              onAlbumSelect={onAlbumSelect}
              onAddToQueue={onAddToQueue}
              onPlayTrack={onPlayTrack}
              onAddFavorite={onAddFavorite}
              onActionComplete={() => {
                setIsResultsOpen(false);
                setSearchText('');
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
