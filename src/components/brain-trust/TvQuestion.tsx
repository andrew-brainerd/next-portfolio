import { Avatar } from '@/components/brain-trust/Avatar';
import { FitText } from '@/components/brain-trust/FitText';
import { TvAnswers } from '@/components/brain-trust/TvAnswers';
import { rectStyle, WIDE } from '@/components/brain-trust/TvStage';
import { formatPoints, isFinalRound, phaseLabel, playerName, remainingMs, resultsShown } from '@/utils/brainTrust';
import { formatNumber } from '@/utils/brainTrustFormats';
import type { BrainTrustGame } from '@/types/brainTrust';

interface TvQuestionProps {
  game: BrainTrustGame;
  now: number;
}

const promptSize = (prompt: string, revealed: boolean) => {
  if (revealed) return 'text-[2.1cqw]';
  if (prompt.length > 140) return 'text-[2.8cqw]';
  if (prompt.length > 80) return 'text-[3.3cqw]';
  return 'text-[3.9cqw]';
};

// A long topic shrinks rather than running under the timer (TM-02).
const topicSize = (label: string) => {
  if (label.length > 60) return 'text-[1.3cqw]';
  if (label.length > 40) return 'text-[1.6cqw]';
  return 'text-[1.9cqw]';
};

const sourceHost = (url?: string) => {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, '') : undefined;
  } catch {
    return undefined;
  }
};

export const TvQuestion = ({ game, now }: TvQuestionProps) => {
  const q = game.question;
  const at = game.current;
  if (!q || !at) return null;
  const revealed = q.answerIndex !== undefined;
  const results = resultsShown(game);
  const reading = game.status === 'reading';
  const left = remainingMs(game, now);
  const total = Math.max(1, at.phaseEndsAt - at.phaseStartedAt);
  const target = playerName(game, q.targetUserId);
  // Smaller chips for a full room, so two rows stay inside the strip.
  const chip = game.players.length > 8 ? 'pr-[1cqw] py-[0.15cqw] pl-[0.2cqw] text-[1.3cqw]' : 'pr-[1.2cqw] py-[0.25cqw] pl-[0.3cqw] text-[1.6cqw]';
  const topicLabel = target ? `${q.topic} · for ${target}` : q.topic;

  return (
    <>
      <div
        style={rectStyle(WIDE.topBar)}
        className="flex items-center justify-between gap-[1cqw] rounded-[1.4cqw] bg-bt-night/75 px-[1.4cqw] pb-[0.5cqw] backdrop-blur-sm"
      >
        <div className="min-w-0">
          <p className="truncate text-[1.3cqw] text-bt-mist">{phaseLabel(game)}</p>
          <p className={`truncate font-semibold text-bt-gold ${topicSize(topicLabel)}`}>
            {q.topic}
            {target && <span className="text-bt-cream"> · for {target}</span>}
          </p>
        </div>
        {reading && <p className="shrink-0 text-[1.9cqw] font-semibold tracking-widest text-bt-gold uppercase">Listen</p>}
        {!revealed && !reading && (
          <p className={`w-[2ch] shrink-0 text-right text-[3.2cqw] font-bold tabular-nums ${left <= (isFinalRound(game) ? 10_000 : 5000) ? 'text-bt-coral' : 'text-bt-cream'}`}>
            {Math.ceil(left / 1000)}
          </p>
        )}
        {!revealed && !reading && (
          <div className="absolute inset-x-[1.4cqw] bottom-[0.25cqw] h-[0.3cqw] overflow-hidden rounded-full bg-bt-cream/15">
            <div className="h-full bg-bt-gold transition-[width] duration-200 ease-linear" style={{ width: `${(left / total) * 100}%` }} />
          </div>
        )}
      </div>

      <FitText
        fitKey={`${q.key}:${revealed}`}
        style={rectStyle(WIDE.board)}
        className="flex items-center justify-center"
        innerClassName="flex flex-col items-center gap-[0.8cqw] text-center"
      >
        <p className={`leading-snug font-semibold ${promptSize(q.prompt, revealed)} ${revealed ? 'text-bt-mist' : ''}`}>
          {q.prompt}
        </p>
        {revealed && (
          <>
            {q.link && <p className="text-[2cqw] font-semibold text-bt-gold">The others: {q.link}</p>}
            <p className="text-[2cqw] leading-snug">{q.explanation}</p>
            {sourceHost(q.sourceUrl) && <p className="text-[1.3cqw] text-bt-mist">Source: {sourceHost(q.sourceUrl)}</p>}
          </>
        )}
      </FitText>

      <TvAnswers game={game} q={q} revealed={revealed} />

      <div style={rectStyle(WIDE.strip)} className="flex flex-col justify-center gap-[0.8cqw]">
        {!revealed && (
          <p className="text-[1.5cqw] text-bt-mist">
            {game.answeredUserIds.length} of {q.tiebreakUserIds?.length ?? game.players.length} answered
          </p>
        )}
        <ul className="flex flex-wrap gap-[0.6cqw]">
          {game.players.map(player => {
            const answered = game.answeredUserIds.includes(player.userId);
            const answer = game.answers[player.userId];
            let tone = answered ? 'bg-bt-teal' : 'bg-bt-night/70 text-bt-mist';
            let extra = '';
            if (results) {
              const points = answer?.points ?? 0;
              // Partial credit (pick all, order) is neither right nor wrong.
              tone = answer?.correct
                ? 'bg-bt-right text-bt-night'
                : points > 0
                  ? 'bg-bt-gold text-bt-night'
                  : answer
                    ? 'bg-bt-wrong text-bt-night'
                    : 'bg-bt-night/70 text-bt-mist';
              const guess = q.format === 'closest_number' && answer?.guess !== undefined ? ` · ${formatNumber(answer.guess)}` : '';
              extra = `${guess}${points > 0 ? ` +${formatPoints(points)}` : points < 0 ? ` −${formatPoints(-points)}` : answer ? ' ✗' : ' —'}`;
            }
            return (
              <li key={player.userId} className={`flex max-w-full items-center gap-[0.5cqw] rounded-full transition-colors ${chip} ${tone}`}>
                <Avatar id={player.avatar} animals={game.settings.animals} className="w-[1.6em]" />
                <span className={`truncate ${player.avatar ? '' : 'pl-[0.6em]'}`}>
                  {player.displayName}
                  {extra}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
};
