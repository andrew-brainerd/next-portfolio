import { FitText } from '@/components/brain-trust/FitText';
import { CHOICE_BG, CHOICE_TEXT } from '@/components/brain-trust/choiceStyles';
import { rectStyle, SLOT_CLIP, STAGE } from '@/components/brain-trust/TvStage';
import { BRAIN_TRUST_CHOICE_LABELS } from '@/constants/brainTrust';
import { formatPoints, phaseLabel, pickersByChoice, playerName, remainingMs } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

interface TvQuestionProps {
  game: BrainTrustGame;
  now: number;
}

const promptSize = (prompt: string, revealed: boolean) => {
  if (revealed) return 'text-[1.7cqw]';
  if (prompt.length > 140) return 'text-[2.2cqw]';
  if (prompt.length > 80) return 'text-[2.6cqw]';
  return 'text-[3.1cqw]';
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
  const reading = game.status === 'reading';
  const left = remainingMs(game, now);
  const total = Math.max(1, at.phaseEndsAt - at.phaseStartedAt);
  const target = playerName(game, q.targetUserId);
  const pickers = revealed ? pickersByChoice(game, q.choices.length) : [];
  const trueFalse = q.format === 'true_false';

  return (
    <>
      <div
        style={rectStyle(STAGE.topBar)}
        className="flex items-center justify-between gap-[1cqw] rounded-[0.8cqw] bg-bt-night/75 px-[1.4cqw] backdrop-blur-sm"
      >
        <div className="min-w-0">
          <p className="truncate text-[1.1cqw] text-bt-mist">{phaseLabel(game)}</p>
          <p className="truncate text-[1.5cqw] font-semibold text-bt-gold">
            {q.topic}
            {target && <span className="text-bt-cream"> · for {target}</span>}
          </p>
        </div>
        {reading && <p className="text-[1.6cqw] font-semibold tracking-widest text-bt-gold uppercase">Listen</p>}
        {!revealed && !reading && (
          <p className={`w-[2ch] shrink-0 text-right text-[2.8cqw] font-bold tabular-nums ${left <= 5000 ? 'text-bt-coral' : 'text-bt-cream'}`}>
            {Math.ceil(left / 1000)}
          </p>
        )}
        {!revealed && !reading && (
          <div className="absolute inset-x-[1.4cqw] bottom-[0.3cqw] h-[0.3cqw] overflow-hidden rounded-full bg-bt-cream/15">
            <div className="h-full bg-bt-gold transition-[width] duration-200 ease-linear" style={{ width: `${(left / total) * 100}%` }} />
          </div>
        )}
      </div>

      <FitText
        fitKey={`${q.key}:${revealed}`}
        style={rectStyle(STAGE.board)}
        className="flex items-center justify-center"
        innerClassName="flex flex-col items-center gap-[0.8cqw] text-center"
      >
        <p className={`leading-snug font-semibold ${promptSize(q.prompt, revealed)} ${revealed ? 'text-bt-mist' : ''}`}>
          {q.prompt}
        </p>
        {revealed && (
          <>
            <p className="text-[1.6cqw] leading-snug">{q.explanation}</p>
            {sourceHost(q.sourceUrl) && <p className="text-[1.1cqw] text-bt-mist">Source: {sourceHost(q.sourceUrl)}</p>}
          </>
        )}
      </FitText>

      {q.choices.map((choice, i) => {
        const slot = STAGE.slots[i];
        if (!slot) return null;
        const correct = revealed && i === q.answerIndex;
        const dim = revealed && !correct;
        const label = trueFalse ? undefined : BRAIN_TRUST_CHOICE_LABELS[i];
        return (
          <div
            key={choice}
            style={{ ...rectStyle(slot), clipPath: SLOT_CLIP }}
            className={`flex items-center gap-[0.8cqw] px-[1.4cqw] transition-all duration-500 ${
              correct ? 'bg-bt-right/40' : dim ? 'bg-bt-night/70 opacity-60' : ''
            }`}
          >
            <span
              className={`flex aspect-square h-[62%] shrink-0 items-center justify-center rounded-full text-[1.3cqw] font-bold ${CHOICE_BG[i]} ${CHOICE_TEXT[i]}`}
            >
              {label ?? (i === 0 ? '✓' : '✗')}
            </span>
            <FitText fitKey={choice} minScale={0.55} className="flex h-full min-w-0 flex-1 items-center">
              <span className="text-[1.6cqw] leading-tight font-semibold">{choice}</span>
            </FitText>
            {revealed && pickers[i]!.length > 0 && (
              <span className="shrink-0 rounded-full bg-bt-night/70 px-[0.7cqw] text-[1.2cqw]">{pickers[i]!.length}</span>
            )}
          </div>
        );
      })}

      <div style={rectStyle(STAGE.strip)} className="flex flex-col justify-center gap-[0.8cqw]">
        {!revealed && (
          <p className="text-[1.3cqw] text-bt-mist">
            {game.answeredUserIds.length} of {game.players.length} answered
          </p>
        )}
        <ul className="flex flex-wrap gap-[0.7cqw]">
          {game.players.map(player => {
            const answered = game.answeredUserIds.includes(player.userId);
            const answer = game.answers[player.userId];
            let tone = answered ? 'bg-bt-teal' : 'bg-bt-night/70 text-bt-mist';
            let extra = '';
            if (revealed) {
              tone = answer?.correct ? 'bg-bt-right text-bt-night' : answer ? 'bg-bt-wrong text-bt-night' : 'bg-bt-night/70 text-bt-mist';
              extra = answer?.correct ? ` +${formatPoints(answer.points ?? 0)}` : answer ? ' ✗' : ' —';
            }
            return (
              <li key={player.userId} className={`rounded-full px-[1cqw] py-[0.3cqw] text-[1.35cqw] transition-colors ${tone}`}>
                {player.displayName}
                {extra}
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
};
