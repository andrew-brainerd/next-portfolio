import type { GpuFit, GpuFitStatus } from '@/types/gpu';

interface GpuFitBadgeProps {
  fit: GpuFit;
}

const LOOKS: Record<GpuFitStatus, { label: string; className: string }> = {
  fits: { label: 'Should fit', className: 'bg-success/15 text-success' },
  check: { label: 'Might fit', className: 'bg-warning/15 text-warning' },
  no: { label: 'Won’t work', className: 'bg-danger/10 text-danger' }
};

export const GpuFitBadge = ({ fit }: GpuFitBadgeProps) => (
  <div className="text-sm">
    <span className={`inline-block rounded-md px-2 py-0.5 font-medium ${LOOKS[fit.status].className}`}>
      {LOOKS[fit.status].label}
    </span>
    {fit.reasons.map(reason => (
      <p key={reason} className="mt-1 text-muted">
        {reason}
      </p>
    ))}
  </div>
);
