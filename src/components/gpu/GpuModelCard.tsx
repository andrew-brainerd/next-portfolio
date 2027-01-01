import { buttonClass } from '@/components/Button';
import { GpuFitBadge } from '@/components/gpu/GpuFitBadge';
import { SpeedBar } from '@/components/gpu/SpeedBar';
import type { GpuComputer, GpuFilters, GpuModel } from '@/types/gpu';
import { ebaySearchUrl, fitOf, isComputerKnown } from '@/utils/gpu';

interface GpuModelCardProps {
  model: GpuModel;
  computer: GpuComputer;
  filters: GpuFilters;
}

export const GpuModelCard = ({ model, computer, filters }: GpuModelCardProps) => (
  <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
    <div className="flex items-baseline justify-between gap-2">
      <h3 className="font-oswald text-2xl text-fg">{model.name}</h3>
      <span className="text-sm text-muted">{model.vram} GB</span>
    </div>
    <SpeedBar speed={model.speed} />
    <p className="text-sm text-muted">
      {model.length[0]}–{model.length[1]} mm long, {model.supplyWatts} W power supply,{' '}
      {model.needsCable ? 'needs a power cable' : 'no power cable needed'}
    </p>
    {isComputerKnown(computer) && <GpuFitBadge fit={fitOf(model, model.name, computer)} />}
    {model.note && <p className="text-sm text-muted">{model.note}.</p>}
    <a
      href={ebaySearchUrl(model.name, filters)}
      target="_blank"
      rel="noreferrer"
      className={buttonClass('secondary', 'md', 'mt-auto')}
    >
      See used ones on eBay
    </a>
  </div>
);
