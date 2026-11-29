'use client';

import { useEffect } from 'react';

const ART = String.raw`
    _          _   ____
   / \        | | | __ )
  / _ \    _  | | |  _ \
 / ___ \  | |_| | | |_) |
/_/   \_\  \___/  |____/
`;

const GREETING_FLAG = '__ajbGreeted';

// A note for whoever opens devtools, logged once per page load
export const ConsoleGreeting = () => {
  useEffect(() => {
    const w = window as typeof window & { [GREETING_FLAG]?: boolean };
    if (w[GREETING_FLAG]) return;
    w[GREETING_FLAG] = true;
    console.log(
      `%c${ART}%c\nHey, fellow dev 👋 Thanks for poking around.\n\n` +
        `%cHiring, collaborating, or just want to say hi?%c andrew@brainerd.dev\n` +
        `%cPS: try visiting a page that doesn’t exist.`,
      'color:#3b82f6;font-family:monospace;font-weight:bold',
      'font-size:14px',
      'font-size:12px',
      'font-size:12px;font-weight:bold',
      'font-size:11px;color:#888'
    );
  }, []);

  return null;
};
