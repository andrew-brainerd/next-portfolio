'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { serverTimeNow } from '@/api/buzzedClient';

const TICK_MS = 200;
const SAMPLES = 5;
const SAMPLE_GAP_MS = 300;
const RESYNC_MS = 60_000;

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// The answer countdown and buzz order run on the server's clock, not the device's, so a wrong system clock
// neither shows a different countdown nor wins a buzz.
export const useServerClock = () => {
  const offsetRef = useRef<number | null>(null);
  // State, not a function called during render: the React Compiler would memoize that call and freeze the clock.
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;

    // The fastest of a few round trips gives the best estimate.
    const sync = async () => {
      let best = Infinity;
      for (let i = 0; i < SAMPLES && !cancelled; i += 1) {
        const sentAt = Date.now();
        const serverNow = await serverTimeNow().catch(() => undefined);
        const receivedAt = Date.now();
        if (cancelled) return;
        if (serverNow && receivedAt - sentAt < best) {
          best = receivedAt - sentAt;
          offsetRef.current = serverNow + best / 2 - receivedAt;
        }
        await wait(SAMPLE_GAP_MS);
      }
    };

    void sync();
    const id = setInterval(() => void sync(), RESYNC_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now() + (offsetRef.current ?? 0)), TICK_MS);
    return () => clearInterval(id);
  }, []);

  // For event handlers only. Undefined until the clock has synced.
  const exactNow = useCallback(
    () => (offsetRef.current === null ? undefined : Date.now() + offsetRef.current),
    []
  );

  return { now, exactNow };
};
