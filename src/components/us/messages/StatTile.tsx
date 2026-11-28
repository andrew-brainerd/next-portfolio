interface StatTileProps {
  value: string;
  label: string;
  detail: string;
}

export const StatTile = ({ value, label, detail }: StatTileProps) => (
  <div className="rounded-lg border border-line bg-surface p-4">
    <div className="font-mono text-3xl leading-tight text-fg">{value}</div>
    <div className="mt-1 text-xs uppercase tracking-wider text-muted">{label}</div>
    <div className="mt-1.5 text-xs text-subtle">{detail}</div>
  </div>
);
