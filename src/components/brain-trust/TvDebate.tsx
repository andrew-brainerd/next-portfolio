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
      <div className="flex items-baseline justify-between gap-[1cqw]">
        <p className="min-w-0 truncate text-[1.3cqw] tracking-wide text-bt-gold uppercase">While you wait · pick a side</p>
        <p className="shrink-0 text-[1.2cqw] text-bt-mist">{votes === 1 ? '1 vote' : `${votes} votes`}</p>
      </div>
      <div className="flex flex-col gap-[0.3cqw] text-[1.9cqw] leading-tight font-bold">
        <p className="flex items-baseline gap-[0.8cqw]">
          <span className="min-w-0 flex-1 truncate text-bt-teal">{debate.a}</span>
          {votes > 0 && <span className="shrink-0 text-[1.3cqw] text-bt-mist tabular-nums">{split[0]}%</span>}
        </p>
        <p className="flex items-baseline gap-[0.8cqw]">
          <span className="shrink-0 text-[1.2cqw] text-bt-mist uppercase">or</span>
          <span className="min-w-0 flex-1 truncate text-bt-coral">{debate.b}</span>
          {votes > 0 && <span className="shrink-0 text-[1.3cqw] text-bt-mist tabular-nums">{split[1]}%</span>}
        </p>
      </div>
      <div className="flex h-[0.8cqw] shrink-0 overflow-hidden rounded-full bg-bt-night/70">
        <div className="bg-bt-teal transition-[width] duration-700" style={{ width: `${split[0]}%` }} />
        <div className="bg-bt-coral transition-[width] duration-700" style={{ width: `${split[1]}%` }} />
      </div>
    </div>
  );
};
