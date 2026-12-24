'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { advanceNow, fetchGameNow } from '@/api/brainTrustClient';
import { getChannel, leaveChannel, onPusherReconnect } from '@/utils/pusher';
import { advanceDue, showDelay } from '@/utils/brainTrust';
import {
  BRAIN_TRUST_ANSWER_COUNT,
  BRAIN_TRUST_DEBATE,
  BRAIN_TRUST_HOST,
  BRAIN_TRUST_PREP,
  BRAIN_TRUST_UPDATED,
  brainTrustChannelName
} from '@/constants/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

const EVENTS = [BRAIN_TRUST_UPDATED, BRAIN_TRUST_ANSWER_COUNT, BRAIN_TRUST_PREP, BRAIN_TRUST_HOST, BRAIN_TRUST_DEBATE];

// Pusher misses are silent, so a reconnect, a re-focus and a slow poll each reconcile on their own.
const RECONCILE_MS = 8_000;
const RECONCILE_DEBOUNCE_MS = 20;
const ADVANCE_RETRY_MS = 1_000;

// `showEarlyMs`: how long before the shared switch moment this screen changes phase (spec TH-09).
export const useBrainTrustGame = (gameId: string | undefined, initial?: BrainTrustGame, showEarlyMs = 0) => {
  const [game, setGame] = useState<BrainTrustGame | undefined>(initial);
  const [error, setError] = useState<string>();
  // Refetches race: drop any response a newer request has superseded.
  const requestRef = useRef(0);
  const appliedRef = useRef(0);
  const shownRef = useRef(initial);
  const heldRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Server clock offset from game responses; the fastest round trip gives the best estimate.
  const clockRef = useRef<{ offset: number; rtt: number }>({ offset: 0, rtt: Infinity });

  const show = useCallback(
    (next: BrainTrustGame) => {
      const apply = () => {
        shownRef.current = next;
        setGame(next);
      };
      clearTimeout(heldRef.current);
      const wait = showDelay(shownRef.current, next, Date.now() + clockRef.current.offset, showEarlyMs);
      if (wait > 0) heldRef.current = setTimeout(apply, wait);
      else apply();
    },
    [showEarlyMs]
  );
  useEffect(() => () => clearTimeout(heldRef.current), []);

  const refetch = useCallback(async () => {
    if (!gameId) return;
    const request = (requestRef.current += 1);
    const sentAt = Date.now();
    const result = await fetchGameNow(gameId);
    const receivedAt = Date.now();
    if (result.ok && receivedAt - sentAt < clockRef.current.rtt) {
      clockRef.current = { offset: result.data.serverNow + (receivedAt - sentAt) / 2 - receivedAt, rtt: receivedAt - sentAt };
    }
    if (request <= appliedRef.current) return;
    appliedRef.current = request;
    if (result.ok) {
      show(result.data);
      setError(undefined);
    } else {
      setError(result.message);
    }
  }, [gameId, show]);

  useEffect(() => {
    if (!gameId) return undefined;
    const name = brainTrustChannelName(gameId);
    const channel = getChannel(name);
    let pending: ReturnType<typeof setTimeout> | undefined;
    const reconcileSoon = () => {
      clearTimeout(pending);
      pending = setTimeout(refetch, RECONCILE_DEBOUNCE_MS);
    };
    // A lock-in shows at once (TM-06); the refetch after it fills in the rest.
    const markAnswered = (data?: { key?: string; userId?: string }) => {
      const { key, userId } = data ?? {};
      if (key && userId) {
        setGame(current =>
          current?.question?.key === key && !current.answeredUserIds.includes(userId)
            ? { ...current, answeredUserIds: [...current.answeredUserIds, userId] }
            : current
        );
      }
    };
    EVENTS.forEach(event => channel.bind(event, reconcileSoon));
    channel.bind(BRAIN_TRUST_ANSWER_COUNT, markAnswered);
    const offReconnect = onPusherReconnect(refetch);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refetch();
    };
    document.addEventListener('visibilitychange', onVisible);
    const reconcile = setInterval(refetch, RECONCILE_MS);
    reconcileSoon();

    return () => {
      EVENTS.forEach(event => channel.unbind(event, reconcileSoon));
      channel.unbind(BRAIN_TRUST_ANSWER_COUNT, markAnswered);
      clearTimeout(pending);
      offReconnect();
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(reconcile);
      // The Pusher instance method; `channel.unsubscribe()` can leave the client silently deaf.
      leaveChannel(name);
    };
  }, [gameId, refetch]);

  const serverNow = useCallback(() => Date.now() + clockRef.current.offset, []);

  return { game, error, refetch, serverNow };
};

const TICK_MS = 200;

// Server time as state, so renders see it change. Calling `serverNow()` during render isn't enough: the
// React Compiler memoizes the call because the function itself never changes.
export const useBrainTrustNow = (serverNow: () => number) => {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const id = setInterval(() => setNow(serverNow()), TICK_MS);
    return () => clearInterval(id);
  }, [serverNow]);
  return now;
};

// Any participant may advance once a phase is over; the server refuses early calls.
export const useBrainTrustTicker = (
  game: BrainTrustGame | undefined,
  serverNow: () => number,
  refetch: () => Promise<void>,
  delayMs = 0
) => {
  const attemptRef = useRef<{ seq: number; at: number }>({ seq: -1, at: 0 });

  useEffect(() => {
    if (!game) return undefined;
    const id = setInterval(() => {
      const now = serverNow();
      if (!advanceDue(game, now, delayMs)) return;
      const last = attemptRef.current;
      if (last.seq === game.seq && Date.now() - last.at < ADVANCE_RETRY_MS) return;
      attemptRef.current = { seq: game.seq, at: Date.now() };
      void advanceNow(game.id).then(refetch);
    }, 250);
    return () => clearInterval(id);
  }, [game, serverNow, refetch, delayMs]);
};

// Debate cards rotate on the server's clock with no event, so fetch the next one when this one ends, or the first
// when a pause has gone on long enough.
export const useBrainTrustDebateRefresh = (game: BrainTrustGame | undefined, refetch: () => void) => {
  const next = game?.debate?.endsAt ?? game?.debateAt;
  const delay = game && next !== undefined ? next - game.serverNow + 250 : undefined;
  useEffect(() => {
    if (delay === undefined) return undefined;
    const id = setTimeout(refetch, Math.max(250, delay));
    return () => clearTimeout(id);
  }, [delay, refetch, game?.debate?.id]);
};
