import { QrCode } from '@/components/brain-trust/QrCode';
import { TvDebate } from '@/components/brain-trust/TvDebate';
import { brainTrustJoinUrl, discardLine } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

// A paused game covers the question; after a minute the room gets debate cards to vote on (spec TB-29).
export const TvPaused = ({ game, origin }: { game: BrainTrustGame; origin: string }) => (
  <div className="absolute top-[9%] right-[4%] bottom-[13%] left-[40%] flex animate-fade-in-up flex-col items-center justify-center gap-[2.5cqw] rounded-[1.5cqw] border-[0.15cqw] border-bt-line/60 bg-bt-night/90 px-[4cqw] text-center">
    <p className="text-[6cqw] leading-none font-bold tracking-widest text-bt-gold uppercase">Paused</p>
    {game.debate ? (
      <div className="w-full text-left [zoom:1.6]">
        <TvDebate debate={game.debate} />
      </div>
    ) : (
      <p className="text-[1.9cqw] text-bt-mist">Anyone can resume from their phone.</p>
    )}
    {discardLine(game) && <p className="text-[1.6cqw] text-bt-coral">{discardLine(game)}</p>}
    <div className="flex items-center gap-[1.5cqw] text-left">
      <QrCode url={brainTrustJoinUrl(origin, game.joinCode)} className="size-[14cqw] shrink-0 rounded-[0.6cqw] p-[0.3cqw]" />
      <div>
        <p className="text-[2.2cqw] font-semibold text-bt-cream">Scan to rejoin</p>
        <p className="text-[1.9cqw] text-bt-mist">
          Game <span className="font-bold tracking-widest text-bt-gold">{game.joinCode}</span>
        </p>
      </div>
    </div>
  </div>
);
