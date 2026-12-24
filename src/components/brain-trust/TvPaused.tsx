import { TvDebate } from '@/components/brain-trust/TvDebate';
import type { BrainTrustGame } from '@/types/brainTrust';

// A paused game covers the question; after a minute the room gets debate cards to vote on (spec TB-29).
export const TvPaused = ({ game }: { game: BrainTrustGame }) => (
  <div className="absolute top-[9%] right-[4%] bottom-[13%] left-[40%] flex animate-fade-in-up flex-col items-center justify-center gap-[2.5cqw] rounded-[1.5cqw] border-[0.15cqw] border-bt-line/60 bg-bt-night/90 px-[4cqw] text-center">
    <p className="text-[6cqw] leading-none font-bold tracking-widest text-bt-gold uppercase">Paused</p>
    {game.debate ? (
      <div className="w-full text-left [zoom:1.6]">
        <TvDebate debate={game.debate} />
      </div>
    ) : (
      <p className="text-[1.9cqw] text-bt-mist">Anyone can resume from their phone.</p>
    )}
  </div>
);
