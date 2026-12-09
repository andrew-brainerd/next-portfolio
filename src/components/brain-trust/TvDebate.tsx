import { debateSplit } from '@/utils/brainTrust';
import type { BrainTrustDebate } from '@/types/brainTrust';

interface TvDebateProps {
  debate: BrainTrustDebate;
}

// The lobby's either/or card and how the room is splitting (spec TK-16).
export const TvDebate = ({ debate }: TvDebateProps) => {
  const split = debateSplit(debate.counts);
  const votes = debate.counts[0] + debate.counts[1];
  return (
    <div key={debate.id} className="flex animate-fade-in-up flex-col gap-[0.6cqw]">
      <div className="flex items-baseline justify-between">
        <p className="text-[1.2cqw] tracking-wide text-bt-gold uppercase">While you wait · pick a side on your phone</p>
        <p className="text-[1.1cqw] text-bt-mist">{votes === 1 ? '1 vote' : `${votes} votes`}</p>
      </div>
      <div className="flex items-center gap-[1cqw] text-[2.4cqw] leading-none font-bold">
        <span className="min-w-0 flex-1 truncate text-right text-bt-teal">{debate.a}</span>
        <span className="text-[1.4cqw] text-bt-mist uppercase">or</span>
        <span className="min-w-0 flex-1 truncate text-bt-coral">{debate.b}</span>
      </div>
      <div className="flex h-[1cqw] overflow-hidden rounded-full bg-bt-night/70">
        <div className="bg-bt-teal transition-[width] duration-700" style={{ width: `${split[0]}%` }} />
        <div className="bg-bt-coral transition-[width] duration-700" style={{ width: `${split[1]}%` }} />
      </div>
      {votes > 0 && (
        <div className="flex justify-between text-[1.1cqw] text-bt-mist tabular-nums">
          <span>{split[0]}%</span>
          <span>{split[1]}%</span>
        </div>
      )}
    </div>
  );
};
