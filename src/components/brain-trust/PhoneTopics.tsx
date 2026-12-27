'use client';

import { useCallback, useEffect, useState } from 'react';

import { setBrainTrustEditing, updateBrainTrustInterests } from '@/api/brainTrust';
import { TopicSummary } from '@/components/brain-trust/TopicSummary';
import { TopicsView } from '@/components/brain-trust/TopicsView';
import { PHONE_PANEL } from '@/components/brain-trust/phoneStyles';
import { BRAIN_TRUST_LIMITS } from '@/constants/brainTrust';
import type { BrainTrustGame, BrainTrustPlayer } from '@/types/brainTrust';
import { topicStatus } from '@/utils/brainTrust';

// Well inside the two minutes the server waits before it gives up on a phone.
const EDITING_BEAT_MS = 20_000;

interface PhoneTopicsProps {
  game: BrainTrustGame;
  player: BrainTrustPlayer;
  onChange: () => void;
}

// A player's topics for this game, editable from the phone while the game is in the lobby (spec TK-07).
export const PhoneTopics = ({ game, player, onChange }: PhoneTopicsProps) => {
  const { familyFriendly } = game.settings;
  const max = player.guest ? BRAIN_TRUST_LIMITS.guestInterests : BRAIN_TRUST_LIMITS.interests;
  const labels = player.interests.map(i => i.label);
  const refused = player.refusedInterests ?? [];
  // Editing starts from everything the player typed, refused topics included, so saving never drops them.
  const typed = [...labels, ...refused].slice(0, max);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const startEditing = () => {
    setError(undefined);
    setEditing(true);
  };

  // The game doesn't start until this is over (spec TK-20).
  const gameId = game.id;
  useEffect(() => {
    if (!editing) return undefined;
    const say = (on: boolean) => void setBrainTrustEditing(gameId, on);
    say(true);
    const id = setInterval(() => say(true), EDITING_BEAT_MS);
    return () => {
      clearInterval(id);
      say(false);
    };
  }, [editing, gameId]);

  const stopEditing = useCallback(() => setEditing(false), []);

  const save = async (topics: string[]) => {
    setBusy(true);
    setError(undefined);
    const result = await updateBrainTrustInterests(game.id, topics);
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    stopEditing();
    onChange();
  };

  return (
    <div className={`w-full text-left ${PHONE_PANEL}`}>
      <TopicSummary
        topics={labels}
        empty="No topics yet. Add some and questions will be written for you."
        onEdit={startEditing}
        status={topic => topicStatus(game, topic)}
      />
      {refused.length > 0 && (
        <p className="mt-2 text-sm text-bt-coral">
          Not used in this game: {refused.join(', ')}. It’s family-friendly, so adult topics are left out.
        </p>
      )}
      {editing && (
        <TopicsView
          colors={game.settings.colors}
          initial={typed}
          max={max}
          notes={[
            ...(familyFriendly ? ['This game is family-friendly, so adult topics won’t be used.'] : []),
            ...(player.guest ? [] : ['Saved to your profile for next time too.'])
          ]}
          busy={busy}
          error={error}
          onDone={save}
          onCancel={stopEditing}
        />
      )}
    </div>
  );
};
