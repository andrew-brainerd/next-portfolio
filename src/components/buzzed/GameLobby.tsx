'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, buttonClass } from '@/components/Button';

import { setBuzzedVideo, startBuzzedGame } from '@/api/buzzed';
import { useBuzzedGameSync } from '@/hooks/useBuzzedGameSync';
import { BUZZED_ROUTE, buzzedTvRoute } from '@/constants/routes';
import { parseYouTubeVideoId, youTubeThumbnail, youTubeWatchUrl } from '@/utils/buzzed';
import { BUZZED_TARGET_LABELS, MIN_BUZZED_PLAYERS } from '@/constants/buzzed';
import { QrCode } from '@/components/brain-trust/QrCode';
import { GameMenu } from '@/components/buzzed/GameMenu';
import { LookPicker } from '@/components/buzzed/LookPicker';
import { PlayerBadge } from '@/components/buzzed/PlayerBadge';
import { VideoPicker } from '@/components/buzzed/VideoPicker';
import type { BuzzedGame } from '@/types/buzzed';

interface GameLobbyProps {
  initialGame: BuzzedGame;
  currentUserId: string;
}

export const GameLobby = ({ initialGame, currentUserId }: GameLobbyProps) => {
  const router = useRouter();
  const [game, setGame] = useState(initialGame);
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [savingVideo, setSavingVideo] = useState(false);

  const isHost = game.ownerUserId === currentUserId;
  const pendingVideoId = parseYouTubeVideoId(videoUrl);
  const enoughPlayers = game.players.length >= MIN_BUZZED_PLAYERS;

  const onSaveVideo = async () => {
    if (!pendingVideoId) return;
    setSavingVideo(true);
    try {
      const fresh = await setBuzzedVideo(game.id, pendingVideoId);
      setGame(fresh);
      setVideoUrl('');
    } finally {
      setSavingVideo(false);
    }
  };

  useBuzzedGameSync(initialGame.id, fresh => {
    if (fresh.status !== 'lobby') {
      router.refresh();
      return;
    }
    setGame(fresh);
  });

  const onStart = async () => {
    setPending(true);
    try {
      await startBuzzedGame(game.id);
      router.refresh();
    } finally {
      setPending(false);
    }
  };

  const onCopy = async () => {
    const link = `${window.location.origin}${BUZZED_ROUTE}/join/${game.joinCode}`;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="min-w-0 truncate font-oswald text-3xl text-fg sm:text-4xl">{game.name}</h1>
        <GameMenu game={game} currentUserId={currentUserId} onChange={setGame} />
      </div>

      {isHost && game.target === 'host' && (
        <div className="rounded-lg border border-line bg-surface p-4 text-center">
          <p className="mb-3 text-sm text-muted">On the TV&apos;s browser? Fill the screen with the video and scores.</p>
          <Link href={buzzedTvRoute(game.id)} className={buttonClass('secondary', 'md', 'w-full')}>
            Use this screen as the TV
          </Link>
        </div>
      )}

      <div className="rounded-lg border border-line bg-surface p-5 text-center">
        <p className="mb-3 text-sm text-muted">Scan to join. No account needed.</p>
        <QrCode
          url={`https://brainerd.dev${BUZZED_ROUTE}/join/${game.joinCode}`}
          className="mx-auto mb-3 size-52 overflow-hidden rounded-lg"
        />
        <p className="font-mono text-4xl font-bold tracking-[0.3em] text-fg">{game.joinCode}</p>
        <Button variant="secondary" size="sm" className="mt-3" onClick={onCopy}>
          {copied ? 'Link copied' : 'Copy join link'}
        </Button>
      </div>

      <LookPicker game={game} currentUserId={currentUserId} onChange={setGame} />

      <div className="rounded-lg border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-4 py-2">
          <h2 className="text-sm font-medium text-muted">
            Players ({game.players.length})
            {!enoughPlayers && <span className="ml-2 text-xs text-subtle">need at least {MIN_BUZZED_PLAYERS}</span>}
          </h2>
        </div>

        {game.players.length === 0 && (
          <p className="px-4 py-3 text-sm text-subtle">
            Nobody yet — send them the join link.
          </p>
        )}

        <ul>
          {game.players.map(player => (
            <li
              key={player.userId}
              className="flex items-center gap-2.5 border-b border-line px-4 py-2.5 text-sm text-fg last:border-b-0"
            >
              <PlayerBadge player={player} />
              <span className="flex-1 truncate">{player.displayName}</span>
              {player.userId === game.ownerUserId && <span className="text-xs text-subtle">host</span>}
              {player.userId === currentUserId && <span className="text-xs text-subtle">you</span>}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-lg border border-line bg-surface">
        <div className="border-b border-line px-4 py-2">
          <h2 className="text-sm font-medium text-muted">Video</h2>
        </div>

        <div className="space-y-3 p-4">
          {game.videoId ? (
            <a
              href={youTubeWatchUrl(game.videoId)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-md transition-colors hover:bg-surface-raised"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={youTubeThumbnail(game.videoId)}
                alt=""
                className="h-14 w-24 shrink-0 rounded object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-sm text-fg">{game.videoTitle ?? 'YouTube video'}</p>
                <p className="truncate font-mono text-xs text-subtle">{game.videoId}</p>
              </div>
            </a>
          ) : (
            <p className="text-sm text-subtle">
              {isHost ? 'No video set yet.' : 'The host hasn’t picked a video yet.'}
            </p>
          )}

          {isHost && (
            <div className="space-y-2">
              <VideoPicker
                value={videoUrl}
                onChange={setVideoUrl}
                returnPath={`${BUZZED_ROUTE}/${game.id}`}
                id="lobby-video"
              />
              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                disabled={!pendingVideoId || savingVideo}
                onClick={onSaveVideo}
              >
                {game.videoId ? 'Change video' : 'Set video'}
              </Button>
            </div>
          )}
        </div>
      </div>

      <p className="text-center text-sm text-subtle">
        Playing on: {BUZZED_TARGET_LABELS[game.target]}
        {` · ${game.settings.answerWindowMs / 1000}s to answer`}
      </p>

      {isHost ? (
        <Button size="lg" className="w-full" disabled={pending || !enoughPlayers} onClick={onStart}>
          Start game
        </Button>
      ) : (
        <p className="text-center text-sm text-muted">Waiting for the host to start…</p>
      )}
    </div>
  );
};
