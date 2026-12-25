import { Avatar } from '@/components/brain-trust/Avatar';
import { PHONE_LABEL, PHONE_PANEL } from '@/components/brain-trust/phoneStyles';
import { hasRoom, roomRows, roomTitle, winsLabel } from '@/utils/brainTrust';
import type { BrainTrustGame } from '@/types/brainTrust';

interface PhoneRoomProps {
  game: BrainTrustGame;
  userId: string;
}

// The room's stats across its games, folded away until asked for (spec TB-31).
export const PhoneRoom = ({ game, userId }: PhoneRoomProps) => {
  if (!game.room || !hasRoom(game)) return null;
  return (
    <details className={`w-full text-left ${PHONE_PANEL}`}>
      <summary className="min-h-8 cursor-pointer font-oswald text-lg font-bold text-bt-gold">Room stats</summary>
      <p className={`mt-2 ${PHONE_LABEL}`}>{roomTitle(game.room)}</p>
      <ol className="mt-2 flex flex-col gap-2">
        {roomRows(game.room).map(({ player, rank, note }) => (
          <li
            key={player.userId}
            className={`rounded-2xl px-3 py-2 ${player.userId === userId ? 'bg-bt-panel ring-2 ring-bt-gold' : 'bg-bt-night/60'}`}
          >
            <div className="flex items-center gap-2">
              <span className="font-oswald font-bold text-bt-mist">{rank}.</span>
              <Avatar id={player.avatar} animals={game.settings.animals} className="w-7" />
              <span className="min-w-0 flex-1 truncate">{player.displayName}</span>
              <span className="font-oswald text-lg font-bold whitespace-nowrap">{winsLabel(player.wins)}</span>
            </div>
            <p className="text-sm text-bt-mist">{note}</p>
          </li>
        ))}
      </ol>
    </details>
  );
};
