import { FitText } from '@/components/brain-trust/FitText';
import { rectStyle, STAGE } from '@/components/brain-trust/TvStage';
import { phaseLabel, playerName, remainingMs } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

interface TvIntroProps {
  game: BrainTrustGame;
  now: number;
}

export const TvIntro = ({ game, now }: TvIntroProps) => {
  const q = game.question;
  const at = game.current;
  if (!q || !at) return null;
  const target = playerName(game, q.targetUserId);
  const total = Math.max(1, at.phaseEndsAt - at.phaseStartedAt);
  const left = remainingMs(game, now);

  return (
    <div
      key={q.key}
      style={rectStyle(STAGE.panel)}
      className="flex animate-fade-in-up flex-col items-center justify-center gap-[1.2cqw] rounded-[1.2cqw] border-[0.15cqw] border-bt-line/60 bg-bt-night/85 px-[3cqw] text-center backdrop-blur-sm"
    >
      <p className="text-[1.6cqw] tracking-widest text-bt-mist uppercase">{phaseLabel(game)}</p>
      <p className="text-[1.4cqw] tracking-[0.3em] text-bt-cream/70 uppercase">Next category</p>
      <FitText fitKey={q.topic} minScale={0.4} className="flex h-[14cqw] w-full items-center justify-center">
        <p className="text-[6cqw] leading-tight font-bold text-bt-gold">{q.topic}</p>
      </FitText>
      {target && <p className="text-[2.2cqw] text-bt-cream">This one&apos;s for {target}!</p>}
      <div className="mt-[1cqw] h-[0.4cqw] w-1/2 overflow-hidden rounded-full bg-bt-cream/15">
        <div className="h-full bg-bt-gold transition-[width] duration-200 ease-linear" style={{ width: `${(left / total) * 100}%` }} />
      </div>
    </div>
  );
};
