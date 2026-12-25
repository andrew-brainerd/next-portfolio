import { Avatar } from '@/components/brain-trust/Avatar';
import { FitText } from '@/components/brain-trust/FitText';
import { rectStyle, WIDE } from '@/components/brain-trust/TvStage';
import { phaseLabel, playerName, remainingMs } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

interface TvWagerProps {
  game: BrainTrustGame;
  now: number;
}

// All In: everyone bets on the topic while the question stays hidden (spec TB-36).
export const TvWager = ({ game, now }: TvWagerProps) => {
  const q = game.question;
  const at = game.current;
  if (!q || !at) return null;
  const target = playerName(game, q.targetUserId);
  const last = at.index === game.settings.questionsPerRound - 1;
  const total = Math.max(1, at.phaseEndsAt - at.phaseStartedAt);
  const chip = game.players.length > 8 ? 'pr-[1cqw] py-[0.15cqw] pl-[0.2cqw] text-[1.3cqw]' : 'pr-[1.2cqw] py-[0.25cqw] pl-[0.3cqw] text-[1.6cqw]';

  return (
    <>
      <div
        key={q.key}
        style={rectStyle({ left: 30, top: 6, width: 68, height: 56 })}
        className="flex animate-fade-in-up flex-col items-center justify-center gap-[1cqw] rounded-[2cqw] border-[0.15cqw] border-bt-line/60 bg-bt-night/85 px-[3cqw] text-center"
      >
        <p className="text-[1.6cqw] text-bt-mist">{phaseLabel(game)}</p>
        <p className="font-oswald text-[4cqw] leading-none font-bold uppercase">Place your bets</p>
        <FitText fitKey={q.topic} minScale={0.4} className="flex h-[11cqw] w-full items-center justify-center">
          <p className="text-[6.4cqw] leading-tight font-bold text-bt-gold">{q.topic}</p>
        </FitText>
        <p className="text-[2cqw]">
          {target && `This one's for ${target}! `}
          {last ? 'Last question! Bet as much as you like.' : 'Bet up to 1,000 points on your phone.'}
        </p>
        <div className="mt-[0.6cqw] h-[0.4cqw] w-1/2 overflow-hidden rounded-full bg-bt-cream/15">
          <div className="h-full bg-bt-gold transition-[width] duration-200 ease-linear" style={{ width: `${(remainingMs(game, now) / total) * 100}%` }} />
        </div>
      </div>
      <div style={rectStyle(WIDE.strip)} className="flex flex-col justify-center gap-[0.8cqw]">
        <p className="text-[1.5cqw] text-bt-mist">
          {game.answeredUserIds.length} of {game.players.length} have bet
        </p>
        <ul className="flex flex-wrap gap-[0.6cqw]">
          {game.players.map(player => (
            <li
              key={player.userId}
              className={`flex max-w-full items-center gap-[0.5cqw] rounded-full transition-colors ${chip} ${game.answeredUserIds.includes(player.userId) ? 'bg-bt-teal' : 'bg-bt-night/70 text-bt-mist'}`}
            >
              <Avatar player={player} animals={game.settings.animals} className="w-[1.6em]" />
              <span className={`truncate ${player.avatar ? '' : 'pl-[0.6em]'}`}>{player.displayName}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};
