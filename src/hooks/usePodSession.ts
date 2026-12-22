'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { isAxiosError } from 'axios';
import {
  getPod,
  updateCurrentlyPlaying,
  updatePodName as updatePodNameApi,
  addMemberToPod,
  addActiveMemberToPod,
  removeActiveMemberFromPod,
  addToPlayHistory,
  pushNowPlayingToClients,
  addToPlayQueue,
  bulkAddToPlayQueue,
  removeFromPlayQueue,
  getFavorites,
  addFavorite,
  removeFavorite,
  getActiveSession,
  startSession as startSessionApi,
  endSession,
  addTrackToSession
} from '@/api/peapod';
import {
  getSpotifyProfile,
  getMyDevices,
  getMyNowPlaying,
  play as spotifyPlay,
  pause as spotifyPause,
  skipToNext,
  seek as spotifySeek,
  transferPlayback as spotifyTransferPlayback
} from '@/api/spotifyClient';
import { getChannel, leaveChannel, onPusherReconnect } from '@/utils/pusher';
import { useSpotifyAuth, usePodConnection, useNowPlayingSync, usePeapodNotify } from '@/hooks/usePeapod';
import { useSpotifyPlayer } from '@/hooks/useSpotifyPlayer';
import type { NowPlaying, Pod, SpotifyDevice, SpotifyProfile, SpotifyTrack } from '@/types/peapod';

const ignore = () => undefined;

export interface PodSession {
  /** Why there's no pod to show: it's gone, or it couldn't be loaded. */
  loadError: 'missing' | 'failed' | null;
  pod: Pod | null;
  profile: SpotifyProfile | null;
  devices: SpotifyDevice[];
  displayNowPlaying: NowPlaying;
  favoriteTrackIds: Set<string>;
  activeSessionId: string | null;
  isPodOwner: boolean;
  isPlaying: boolean | undefined;
  isCurrentFavorited: boolean;
  nextInQueue: SpotifyTrack | undefined;
  currentTrackUri: string | undefined;
  updatePodName: (name: string) => Promise<void>;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  next: () => Promise<void>;
  seek: (positionMs: number) => Promise<void>;
  transferPlayback: (deviceId: string) => Promise<void>;
  playTrack: (track: SpotifyTrack) => Promise<void>;
  startSession: () => Promise<void>;
  stopSession: () => Promise<void>;
  addToQueue: (track: SpotifyTrack) => Promise<void>;
  bulkAddToQueue: (tracks: SpotifyTrack[]) => Promise<void>;
  removeFromQueue: (track: SpotifyTrack) => Promise<void>;
  toggleFavorite: () => void;
  toggleFavoriteTrack: (track: SpotifyTrack) => Promise<void>;
  addFavoriteTrack: (track: SpotifyTrack) => Promise<void>;
  retry: () => Promise<void>;
}

export const usePodSession = (podId: string): PodSession => {
  const hasToken = useSpotifyAuth(s => !!s.accessToken);
  const displayNotification = usePeapodNotify(s => s.displayNotification);
  const { setConnecting, setConnected, setDisconnected } = usePodConnection();
  const { nowPlaying: syncedNowPlaying, setNowPlaying: setSyncedNowPlaying } = useNowPlayingSync();

  const [pod, setPod] = useState<Pod | null>(null);
  const [profile, setProfile] = useState<SpotifyProfile | null>(null);
  const [devices, setDevices] = useState<SpotifyDevice[]>([]);
  const [nowPlaying, setNowPlaying] = useState<NowPlaying>({});
  const [favoriteTrackIds, setFavoriteTrackIds] = useState<Set<string>>(new Set());
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<PodSession['loadError']>(null);

  const prevTrackNameRef = useRef<string | undefined>(undefined);
  const prevTrackItemRef = useRef<SpotifyTrack | undefined>(undefined);
  const trackStartTimeRef = useRef<number>(0);
  const lastPlayedUriRef = useRef<string | null>(null);
  const sessionPlayedUrisRef = useRef<Set<string>>(new Set());
  const playNextDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPlayingNextRef = useRef(false);
  const activeSessionIdRef = useRef<string | null>(null);
  const hasAttemptedResumeRef = useRef(false);
  const podRef = useRef<Pod | null>(null);
  const latestPodLoad = useRef(0);
  const displayItemRef = useRef<SpotifyTrack | undefined>(undefined);

  useEffect(() => {
    activeSessionIdRef.current = activeSessionId;
  }, [activeSessionId]);

  useEffect(() => {
    podRef.current = pod;
  }, [pod]);

  const isPodOwner = !!pod?.owner && !!profile?.id && pod.owner.id === profile.id;

  const fetchPod = useCallback(async () => {
    if (!hasToken) return;
    const load = ++latestPodLoad.current;
    try {
      const data = await getPod(podId);
      if (load !== latestPodLoad.current) return;
      setLoadError(null);
      if (data) setPod(data);
    } catch (err) {
      if (load !== latestPodLoad.current) return;
      setLoadError(isAxiosError(err) && err.response?.status === 404 ? 'missing' : 'failed');
    }
  }, [hasToken, podId]);

  // Shows a queue change at once; if it can't be saved, says so and goes back to the saved queue.
  const changeQueue = useCallback(
    async (change: (queue: SpotifyTrack[]) => SpotifyTrack[], save: () => Promise<unknown>) => {
      const current = podRef.current;
      if (!current) return;
      latestPodLoad.current++;
      const next = { ...current, queue: change(current.queue) };
      podRef.current = next;
      setPod(next);
      try {
        await save();
      } catch {
        displayNotification('Couldn’t update the queue', { icon: 'error' });
        await fetchPod();
      }
    },
    [displayNotification, fetchPod]
  );

  const refreshDevices = useCallback(async () => {
    const data = await getMyDevices().catch(ignore);
    if (data?.devices) setDevices(data.devices);
    return data?.devices as SpotifyDevice[] | undefined;
  }, []);

  const attempt = useCallback(
    async (action: () => Promise<unknown>, message: string) => {
      try {
        await action();
      } catch {
        displayNotification(message, { icon: 'error' });
      }
    },
    [displayNotification]
  );

  const handlePlayerStateChange = useCallback(
    (data: NowPlaying) => {
      setNowPlaying(data);
      const currentUri = data.item?.uri;

      if (currentUri && data.item) {
        const track = data.item;
        if (currentUri !== lastPlayedUriRef.current) {
          updateCurrentlyPlaying(podId, currentUri).catch(ignore);
          if (activeSessionIdRef.current) {
            addTrackToSession(podId, activeSessionIdRef.current, track).catch(ignore);
          }
        }

        if (podRef.current?.queue.some(t => t.uri === currentUri)) {
          void changeQueue(
            queue => queue.filter(t => t.uri !== currentUri),
            () => removeFromPlayQueue(podId, track)
          );
        }

        lastPlayedUriRef.current = currentUri;
        if (activeSessionIdRef.current) {
          sessionPlayedUrisRef.current.add(currentUri);
        }
      }

      if (playNextDebounceRef.current) clearTimeout(playNextDebounceRef.current);

      if (!data.is_playing && data.progress_ms === 0 && lastPlayedUriRef.current && !isPlayingNextRef.current) {
        playNextDebounceRef.current = setTimeout(async () => {
          isPlayingNextRef.current = true;
          try {
            const queued = podRef.current?.queue[0];
            if (queued) {
              await spotifyPlay({ uris: [queued.uri] });
            } else if (podRef.current && activeSessionIdRef.current) {
              const favs = (await getFavorites(podId))?.items || [];
              const unplayed = favs.filter(f => !sessionPlayedUrisRef.current.has(f.track.uri));
              if (unplayed.length > 0) {
                const randomFav = unplayed[Math.floor(Math.random() * unplayed.length)];
                await spotifyPlay({ uris: [randomFav.track.uri] });
              }
            }
          } catch {
            displayNotification('Couldn’t play the next song', { icon: 'error' });
          } finally {
            isPlayingNextRef.current = false;
          }
        }, 500);
      } else if (data.is_playing) {
        isPlayingNextRef.current = false;
      }
    },
    [podId, changeQueue, displayNotification]
  );

  useEffect(
    () => () => {
      if (playNextDebounceRef.current) clearTimeout(playNextDebounceRef.current);
    },
    []
  );

  const { deviceId: browserDeviceId, isReady: isPlayerReady } = useSpotifyPlayer({
    enabled: hasToken && isPodOwner,
    onStateChange: handlePlayerStateChange
  });

  const displayNowPlaying = isPodOwner ? nowPlaying : (syncedNowPlaying ?? nowPlaying);
  const isPlaying = displayNowPlaying?.is_playing;
  const trackName = displayNowPlaying?.item?.name;
  const currentTrackUri = displayNowPlaying?.item?.uri;
  const isCurrentFavorited = !!currentTrackUri && favoriteTrackIds.has(currentTrackUri);
  const nextInQueue = pod?.queue?.[0];

  const activeMembers = pod?.activeMembers?.join() ?? '';

  useEffect(() => {
    if (!hasToken) return;
    getSpotifyProfile()
      .then(setProfile)
      .catch(() => displayNotification('Couldn’t reach Spotify', { icon: 'error' }));
  }, [hasToken, displayNotification]);

  useEffect(() => {
    const refetch = () => void fetchPod();
    const refetchWhenShown = () => {
      if (document.visibilityState === 'visible') refetch();
    };
    const timeout = setTimeout(refetch, 0);
    const channel = getChannel(podId);
    channel.bind('podUpdated', refetch);
    channel.bind('memberAdded', refetch);
    const stopReconnect = onPusherReconnect(refetch);
    document.addEventListener('visibilitychange', refetchWhenShown);
    return () => {
      clearTimeout(timeout);
      channel.unbind('podUpdated', refetch);
      channel.unbind('memberAdded', refetch);
      stopReconnect();
      document.removeEventListener('visibilitychange', refetchWhenShown);
      leaveChannel(podId);
    };
  }, [fetchPod, podId]);

  const podLoaded = !!pod;

  // Guests follow what the owner is playing.
  useEffect(() => {
    if (!podLoaded || !profile || isPodOwner) return;
    const channel = getChannel(podId);
    const follow = (data: NowPlaying) => setSyncedNowPlaying(data);
    channel.bind('nowPlaying', follow);
    return () => {
      channel.unbind('nowPlaying', follow);
      setSyncedNowPlaying(null);
    };
  }, [podLoaded, profile, isPodOwner, podId, setSyncedNowPlaying]);

  useEffect(() => {
    if (!podLoaded || !profile) return;
    let active = true;
    const join = async () => {
      setConnecting(podId);
      // Refused for someone who's already a member, which is fine.
      await addMemberToPod(podId, profile).catch(ignore);
      if (!active) return;
      try {
        await addActiveMemberToPod(podId, profile);
        if (active) setConnected();
      } catch {
        if (active) setDisconnected();
      }
    };
    void join();
    return () => {
      active = false;
      removeActiveMemberFromPod(podId, profile.id).catch(ignore);
      setDisconnected();
    };
  }, [podLoaded, podId, profile, setConnecting, setConnected, setDisconnected]);

  // Asked again when someone joins, so they're sent the current song and position.
  useEffect(() => {
    if (!isPodOwner) return;
    getMyNowPlaying()
      .then(data => {
        if (data) setNowPlaying(data);
      })
      .catch(ignore);
  }, [isPodOwner, isPlayerReady, activeMembers]);

  useEffect(() => {
    if (!hasToken) return;
    getFavorites(podId)
      .then(data => {
        setFavoriteTrackIds(new Set((data?.items || []).map(f => f.trackId)));
      })
      .catch(ignore);
  }, [hasToken, podId]);

  useEffect(() => {
    if (!hasToken) return;
    getActiveSession(podId)
      .then(data => {
        if (data?.session) {
          setActiveSessionId(data.session.id);
          sessionPlayedUrisRef.current = new Set(data.session.tracks.map(t => t.uri));
        }
      })
      .catch(ignore);
  }, [hasToken, podId]);

  // This browser only takes over when the owner isn't already listening somewhere else.
  useEffect(() => {
    if (!isPodOwner) return;
    let active = true;
    const connect = async () => {
      const found = await refreshDevices();
      if (!active || !found || !isPlayerReady || !browserDeviceId || found.some(d => d.is_active)) return;
      await spotifyTransferPlayback([browserDeviceId], false).catch(ignore);
      if (active) await refreshDevices();
    };
    void connect();
    return () => {
      active = false;
    };
  }, [isPodOwner, isPlayerReady, browserDeviceId, refreshDevices]);

  useEffect(() => {
    if (hasAttemptedResumeRef.current) return;
    if (!isPodOwner || !isPlayerReady || !browserDeviceId || !nowPlaying?.item?.uri || !pod?.currentlyPlaying) return;
    const wasPlaying = sessionStorage.getItem(`pod_${podId}_playing`) === 'true';
    if (!wasPlaying) return;
    if (nowPlaying.item.uri !== pod.currentlyPlaying) return;
    if (nowPlaying.is_playing) return;
    hasAttemptedResumeRef.current = true;
    spotifyPlay().catch(() => {});
  }, [isPodOwner, isPlayerReady, browserDeviceId, nowPlaying, pod?.currentlyPlaying, podId]);

  useEffect(() => {
    if (isPodOwner && nowPlaying && Object.keys(nowPlaying).length > 0) {
      pushNowPlayingToClients(podId, nowPlaying).catch(ignore);
      sessionStorage.setItem(`pod_${podId}_playing`, String(!!nowPlaying.is_playing));
    }
  }, [nowPlaying, isPodOwner, podId]);

  // Keep latest displayed item in a ref so the track-history effect can capture
  // it on a track change without re-running when the item reference churns.
  useEffect(() => {
    displayItemRef.current = displayNowPlaying?.item;
  });

  useEffect(() => {
    if (
      prevTrackNameRef.current !== undefined &&
      prevTrackNameRef.current !== trackName &&
      isPodOwner &&
      prevTrackItemRef.current
    ) {
      const listenedMs = Date.now() - trackStartTimeRef.current;
      if (listenedMs >= 30000) {
        addToPlayHistory(podId, prevTrackItemRef.current).catch(ignore);
      }
    }
    prevTrackNameRef.current = trackName;
    prevTrackItemRef.current = displayItemRef.current;
    trackStartTimeRef.current = Date.now();
  }, [trackName, isPodOwner, podId]);

  const updatePodName = useCallback(
    (name: string) =>
      attempt(async () => {
        await updatePodNameApi(podId, name);
        setPod(prev => prev && { ...prev, name });
      }, 'Couldn’t rename the pod'),
    [attempt, podId]
  );

  const play = useCallback(
    () =>
      attempt(async () => {
        try {
          if (browserDeviceId) await spotifyTransferPlayback([browserDeviceId], true);
          else await spotifyPlay();
        } catch {
          await spotifyPlay();
        }
      }, 'Couldn’t start playing'),
    [attempt, browserDeviceId]
  );

  const pause = useCallback(() => attempt(spotifyPause, 'Couldn’t pause'), [attempt]);

  const next = useCallback(() => attempt(skipToNext, 'Couldn’t skip'), [attempt]);

  const seek = useCallback(
    (positionMs: number) => attempt(() => spotifySeek(positionMs), 'Couldn’t move to that point'),
    [attempt]
  );

  const transferPlayback = useCallback(
    async (deviceId: string) => {
      await attempt(() => spotifyTransferPlayback([deviceId], true), 'Couldn’t switch devices');
      setTimeout(refreshDevices, 1500);
    },
    [attempt, refreshDevices]
  );

  const playTrack = useCallback(
    (track: SpotifyTrack) =>
      attempt(async () => {
        if (browserDeviceId) await spotifyTransferPlayback([browserDeviceId], false);
        await spotifyPlay({ uris: [track.uri] });
      }, `Couldn’t play "${track.name}"`),
    [attempt, browserDeviceId]
  );

  const startSession = useCallback(
    () =>
      attempt(async () => {
        const session = await startSessionApi(podId);
        sessionPlayedUrisRef.current = new Set();
        activeSessionIdRef.current = session.id;
        setActiveSessionId(session.id);
        if (browserDeviceId) await spotifyTransferPlayback([browserDeviceId], false).catch(ignore);

        const uris = podRef.current?.queue.map(t => t.uri) ?? [];
        if (uris.length > 0) {
          await spotifyPlay({ uris });
          return;
        }
        const favs = (await getFavorites(podId))?.items || [];
        if (favs.length > 0) {
          const randomFav = favs[Math.floor(Math.random() * favs.length)];
          await spotifyPlay({ uris: [randomFav.track.uri] });
        }
      }, 'Couldn’t launch the pod'),
    [attempt, podId, browserDeviceId]
  );

  const stopSession = useCallback(
    () =>
      attempt(async () => {
        if (activeSessionId) {
          await endSession(podId, activeSessionId);
          setActiveSessionId(null);
        }
        sessionPlayedUrisRef.current = new Set();
        await spotifyPause();
      }, 'Couldn’t stop the pod'),
    [attempt, activeSessionId, podId]
  );

  const addToQueue = useCallback(
    async (track: SpotifyTrack) => {
      if (podRef.current?.queue.some(t => t.uri === track.uri)) {
        displayNotification(`"${track.name}" is already in the queue`, { icon: 'info' });
        return;
      }
      displayNotification(`Added "${track.name}" to queue`, { icon: 'queue' });
      await changeQueue(
        queue => [...queue, track],
        () => addToPlayQueue(podId, track)
      );
    },
    [podId, changeQueue, displayNotification]
  );

  const bulkAddToQueue = useCallback(
    async (tracks: SpotifyTrack[]) => {
      const existingUris = new Set(podRef.current?.queue.map(t => t.uri));
      const newTracks = tracks.filter(t => !existingUris.has(t.uri));
      if (newTracks.length === 0) {
        displayNotification('All tracks are already in the queue', { icon: 'info' });
        return;
      }
      displayNotification(`Added ${newTracks.length} tracks to queue`, { icon: 'queue' });
      await changeQueue(
        queue => [...queue, ...newTracks],
        () => bulkAddToPlayQueue(podId, newTracks)
      );
    },
    [podId, changeQueue, displayNotification]
  );

  const removeFromQueue = useCallback(
    (track: SpotifyTrack) =>
      changeQueue(
        queue => queue.filter(t => t.uri !== track.uri),
        () => removeFromPlayQueue(podId, track)
      ),
    [podId, changeQueue]
  );

  const addFavoriteTrack = useCallback(
    async (track: SpotifyTrack) => {
      if (!profile || favoriteTrackIds.has(track.uri)) return;
      await attempt(async () => {
        await addFavorite(podId, track, profile.id);
        setFavoriteTrackIds(prev => new Set(prev).add(track.uri));
      }, 'Couldn’t save that favorite');
    },
    [attempt, profile, favoriteTrackIds, podId]
  );

  const toggleFavoriteTrack = useCallback(
    async (track: SpotifyTrack) => {
      if (!favoriteTrackIds.has(track.uri)) {
        await addFavoriteTrack(track);
        return;
      }
      await attempt(async () => {
        await removeFavorite(podId, track.uri);
        setFavoriteTrackIds(prev => {
          const nextSet = new Set(prev);
          nextSet.delete(track.uri);
          return nextSet;
        });
      }, 'Couldn’t remove that favorite');
    },
    [attempt, addFavoriteTrack, favoriteTrackIds, podId]
  );

  const toggleFavorite = useCallback(() => {
    const track = displayNowPlaying?.item;
    if (track) void toggleFavoriteTrack(track);
  }, [displayNowPlaying, toggleFavoriteTrack]);

  return {
    loadError,
    pod,
    profile,
    devices,
    displayNowPlaying,
    favoriteTrackIds,
    activeSessionId,
    isPodOwner,
    isPlaying,
    isCurrentFavorited,
    nextInQueue,
    currentTrackUri,
    updatePodName,
    play,
    pause,
    next,
    seek,
    transferPlayback,
    playTrack,
    startSession,
    stopSession,
    addToQueue,
    bulkAddToQueue,
    removeFromQueue,
    toggleFavorite,
    toggleFavoriteTrack,
    addFavoriteTrack,
    retry: fetchPod
  };
};
