import { THEME_TILE } from '@/components/brain-trust/choiceStyles';
import { FitText } from '@/components/brain-trust/FitText';
import { rectStyle } from '@/components/brain-trust/TvStage';
import { playerName, remainingMs } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

interface TvThemeProps {
  game: BrainTrustGame;
  now: number;
}

// A themed round's title card, with the first topic under it.
export const TvTheme = ({ game, now }: TvThemeProps) => {
  const q = game.question;
  const at = game.current;
  if (!q?.theme || !at) return null;
  const target = playerName(game, q.targetUserId);
  const total = Math.max(1, at.phaseEndsAt - at.phaseStartedAt);

  return (
    <div key={q.key} style={rectStyle({ left: 38, top: 7, width: 59, height: 72 })} className="flex animate-fade-in-up flex-col gap-[1cqw] text-center">
      <div className={`flex flex-1 flex-col items-center justify-center gap-[1cqw] rounded-[3cqw] px-[2cqw] ${THEME_TILE[q.theme.id]}`}>
        <p className="font-oswald text-[2.4cqw] font-semibold uppercase">
          Round {at.round + 1} of {game.settings.rounds}
        </p>
        <FitText fitKey={q.theme.name} minScale={0.4} className="flex h-[13cqw] w-full items-center justify-center">
          <p className="font-oswald text-[7.4cqw] leading-tight font-bold uppercase">{q.theme.name}</p>
        </FitText>
        <p className="text-[2.6cqw] leading-tight font-semibold">{q.theme.rule}</p>
      </div>
      <div className="rounded-[2cqw] border-[0.15cqw] border-bt-line/60 bg-bt-night/85 px-[2cqw] py-[1.2cqw]">
        <p className="truncate text-[2.6cqw] font-semibold text-bt-gold">
          First up: {q.topic}
          {target && <span className="text-bt-cream">, for {target}</span>}
        </p>
        <div className="mx-auto mt-[0.8cqw] h-[0.4cqw] w-1/2 overflow-hidden rounded-full bg-bt-cream/15">
          <div className="h-full bg-bt-gold transition-[width] duration-200 ease-linear" style={{ width: `${(remainingMs(game, now) / total) * 100}%` }} />
        </div>
      </div>
    </div>
  );
};
