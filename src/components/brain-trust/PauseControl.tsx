'use client';

import { useEffect, useState, type ReactNode } from 'react';

import { controlBrainTrustGame } from '@/api/brainTrust';
import { PhoneDebate } from '@/components/brain-trust/PhoneDebate';
import { GOLD_BUTTON } from '@/components/brain-trust/phoneStyles';
import type { BrainTrustGame } from '@/types/brainTrust';

interface PauseControlProps {
  game: BrainTrustGame;
  onChange: () => void;
}

const usePause = ({ game, onChange }: PauseControlProps) => {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();

  const run = async (action: 'pause' | 'resume') => {
    setBusy(true);
    const result = await controlBrainTrustGame(game.id, action);
    setBusy(false);
    // A 409 means someone else got there first.
    setMessage(result.ok || result.status === 409 ? undefined : result.message);
    onChange();
  };

  return { busy, message, run };
};

// The header's pause button, for every player.
export const PauseButton = (props: PauseControlProps) => {
  const { busy, message, run } = usePause(props);
  return (
    <button
      type="button"
      aria-label="Pause the game"
      title={message ?? 'Pause the game'}
      disabled={busy}
      onClick={() => run('pause')}
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full border-2 border-bt-line/40 text-bt-mist transition hover:text-bt-cream active:scale-95 disabled:cursor-default disabled:opacity-40 short:size-9"
    >
      <span className="h-4 w-1 rounded-full bg-current" />
      <span className="h-4 w-1 rounded-full bg-current" />
    </button>
  );
};

const CONFIRM_MS = 3_000;

interface PausedScreenProps extends PauseControlProps {
  // Only players vote and resume.
  canResume: boolean;
  children?: ReactNode;
}

// Covers the whole phone while the game is paused, so nobody studies the question (spec TB-29). The view underneath
// stays mounted, which keeps a half-made answer.
export const PausedScreen = ({ game, onChange, canResume, children }: PausedScreenProps) => {
  const { busy, message, run } = usePause({ game, onChange });

  // Resuming takes a second tap: the cards move this button as they change, so a stray tap can land on it.
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (!confirming) return undefined;
    const id = setTimeout(() => setConfirming(false), CONFIRM_MS);
    return () => clearTimeout(id);
  }, [confirming]);
  const resume = () => {
    setConfirming(!confirming);
    if (confirming) void run('resume');
  };
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Game paused"
      className="fixed inset-0 z-20 flex flex-col items-center overflow-y-auto bg-bt-night p-6 text-bt-cream"
    >
      <div className="m-auto flex w-full max-w-md flex-col items-center gap-6 text-center short:gap-3">
        <p className="font-oswald text-[clamp(3rem,16vw,5rem)] leading-none font-bold text-bt-gold uppercase">Paused</p>
        {canResume && game.debate ? (
          <PhoneDebate gameId={game.id} debate={game.debate} onChange={onChange} />
        ) : (
          <p className="text-bt-mist">The game is waiting where you left it.</p>
        )}
        {canResume && (
          <button type="button" disabled={busy} onClick={resume} className={GOLD_BUTTON}>
            {confirming ? 'Tap again to resume' : 'Resume'}
          </button>
        )}
        {message && <p className="text-bt-wrong">{message}</p>}
        {children}
      </div>
    </div>
  );
};
