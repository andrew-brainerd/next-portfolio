import { BATTLESHIT_VOLUME_TYPES } from '@/constants/battleshit';
import type { BattleshitVolumes, BattleshitVolumeType } from '@/types/battleshit';

interface BattleshitVolumeProps {
  volumes: BattleshitVolumes;
  onChange: (type: BattleshitVolumeType, percent: number) => void;
}

export const BattleshitVolume = ({ volumes, onChange }: BattleshitVolumeProps) => (
  <div role="group" aria-label="Volume" className="border-t border-line pt-4 text-sm">
    {BATTLESHIT_VOLUME_TYPES.map(({ id, label }) => (
      <label key={id} className="flex min-h-11 items-center gap-3">
        <span className="w-16 text-muted">{label}</span>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={volumes[id]}
          onChange={event => onChange(id, Number(event.target.value))}
          aria-valuetext={`${volumes[id]}%`}
          className="min-w-0 flex-1 accent-accent"
        />
        <span className="w-10 text-right tabular-nums text-fg">{volumes[id]}%</span>
      </label>
    ))}
  </div>
);
