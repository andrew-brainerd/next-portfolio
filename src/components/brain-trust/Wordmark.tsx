import { Bungee } from 'next/font/google';

const bungee = Bungee({ subsets: ['latin'], weight: '400', display: 'swap' });

const WORD =
  'block [-webkit-text-stroke:0.13em_var(--color-bt-night)] [paint-order:stroke_fill] [text-shadow:0_0.05em_0_var(--color-bt-teal),0_0.1em_0_var(--color-bt-teal)]';

/** The game's name as a stage sign, matching the TV and phone apps' wordmark.gd. */
export const Wordmark = () => (
  <span className={`${bungee.className} inline-block pb-[0.1em] text-center text-5xl leading-[0.95] uppercase sm:text-6xl`}>
    <span className={`${WORD} text-bt-gold`}>Brain</span> <span className={`${WORD} text-bt-cream`}>Trust</span>
  </span>
);
