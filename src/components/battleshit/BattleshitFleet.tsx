import { ShipSprite } from '@/components/battleshit/ShipSprite';
import { FLEET } from '@/constants/battleshit';
import type { BattleshitGame } from '@/types/battleshit';
import { isSunk } from '@/utils/battleshit';

interface BattleshitFleetProps {
  game: BattleshitGame;
}

export const BattleshitFleet = ({ game }: BattleshitFleetProps) => (
  <section aria-labelledby="battleshit-fleet">
    <h2 id="battleshit-fleet" className="mb-2 text-sm font-semibold text-muted">
      Enemy fleet
    </h2>
    <ul className="grid grid-cols-2 gap-x-4 gap-y-2 lg:grid-cols-1">
      {FLEET.map(def => {
        const ship = game.ships.find(candidate => candidate.id === def.id);
        const sunk = !!ship && isSunk(game, ship);
        return (
          <li key={def.id} className={sunk ? 'opacity-50' : ''}>
            <span className="block h-6" style={{ width: `${def.size * 1.5}rem` }}>
              <ShipSprite ship={def} />
            </span>
            <span className={`text-sm text-fg ${sunk ? 'line-through' : ''}`}>{def.name}</span>
            <span className="text-sm text-muted"> · {sunk ? 'flushed' : def.size}</span>
          </li>
        );
      })}
    </ul>
  </section>
);
