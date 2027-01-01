'use client';

import { useEffect, useState } from 'react';

import { getGpuCase, startGpuCase } from '@/api/gpu';
import { Button } from '@/components/Button';
import { GPU_CASE_POLL_MS, GPU_SUPPLY_OPTIONS, UNKNOWN_COMPUTER } from '@/constants/gpu';
import type { GpuCase, GpuComputer } from '@/types/gpu';
import { computerFromCase, isComputerKnown } from '@/utils/gpu';

interface ComputerPanelProps {
  computer: GpuComputer;
  savedCases: GpuCase[];
  caseId: string | null;
  onChange: (computer: GpuComputer, caseId: string | null) => void;
}

const FIELD_CLASS =
  'w-full min-w-0 rounded-lg border border-line bg-surface-raised px-3 py-2 text-base text-fg placeholder:text-subtle focus:border-focus focus:outline-none';

const CABLE_VALUES = { unknown: null, yes: true, no: false } as const;

export const ComputerPanel = ({ computer, savedCases, caseId, onChange }: ComputerPanelProps) => {
  const [url, setUrl] = useState('');
  const [cases, setCases] = useState(savedCases);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState('');
  const chosen = cases.find(({ id }) => id === caseId)?.specs ?? null;
  const isLooking = isStarting || pendingId !== null;

  const settle = (found: GpuCase) => {
    if (found.status === 'working') {
      setPendingId(found.id);
      return;
    }
    setPendingId(null);
    if (!found.specs) {
      setError(found.message ?? 'The lookup didn’t work. Try again.');
      return;
    }
    setCases(current => [found, ...current.filter(({ id }) => id !== found.id)]);
    setUrl('');
    onChange(computerFromCase(found.specs, computer), found.id);
  };

  const lookUp = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setIsStarting(true);
    const result = await startGpuCase(url);
    setIsStarting(false);
    if (result.ok) settle(result.data);
    else setError(result.message);
  };

  useEffect(() => {
    if (!pendingId) return;
    const timer = setInterval(async () => {
      const result = await getGpuCase(pendingId);
      if (result.ok && result.data.status !== 'working') settle(result.data);
    }, GPU_CASE_POLL_MS);
    return () => clearInterval(timer);
  });

  const edit = (patch: Partial<GpuComputer>) => onChange({ ...computer, ...patch }, caseId);

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={lookUp} className="flex flex-col gap-2">
        <label htmlFor="gpu-case-url" className="text-sm text-muted">
          Paste a link to the case, or to the whole computer if it came ready-made.
        </label>
        <div className="flex gap-2">
          <input
            id="gpu-case-url"
            type="url"
            required
            placeholder="https://"
            value={url}
            disabled={isLooking}
            onChange={event => setUrl(event.target.value)}
            className={FIELD_CLASS}
          />
          <Button type="submit" className="shrink-0 whitespace-nowrap" disabled={isLooking} aria-busy={isLooking}>
            {isLooking ? 'Looking' : 'Look up'}
          </Button>
        </div>
      </form>
      <div role="status" className="text-sm text-muted empty:hidden">
        {isLooking && 'Reading the specs. This takes up to a minute.'}
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {cases.length > 0 && (
        <select
          aria-label="Saved cases"
          value={chosen ? (caseId ?? '') : ''}
          onChange={event => {
            const next = cases.find(({ id }) => id === event.target.value);
            onChange(next?.specs ? computerFromCase(next.specs, UNKNOWN_COMPUTER) : UNKNOWN_COMPUTER, next?.id ?? null);
          }}
          className={FIELD_CLASS}
        >
          <option value="">No case picked</option>
          {cases.map(({ id, specs }) => (
            <option key={id} value={id}>
              {specs?.name}
            </option>
          ))}
        </select>
      )}
      {chosen && (
        <div className="rounded-lg bg-accent-soft p-3 text-sm text-fg">
          {chosen.maxLengthMm === null && (
            <p className="mb-1 font-medium">No card length found. Enter it below if you know it.</p>
          )}
          <p>{chosen.summary}</p>
          <p className="mt-1 text-muted">
            {chosen.confidence === 'high' ? 'From the manufacturer.' : 'Not confirmed by the manufacturer.'}{' '}
            {chosen.sourceUrl && (
              <a href={chosen.sourceUrl} target="_blank" rel="noreferrer" className="text-link hover:underline">
                Source
              </a>
            )}
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 text-sm text-muted">
        <label className="flex flex-col gap-1">
          Longest card (mm)
          <input
            type="number"
            inputMode="numeric"
            min={100}
            max={700}
            placeholder="Not set"
            value={computer.maxLengthMm ?? ''}
            onChange={event => edit({ maxLengthMm: event.target.value ? Number(event.target.value) : null })}
            className={FIELD_CLASS}
          />
        </label>
        <label className="flex flex-col gap-1">
          Power supply
          <select
            value={computer.supplyWatts ?? ''}
            onChange={event => edit({ supplyWatts: event.target.value ? Number(event.target.value) : null })}
            className={FIELD_CLASS}
          >
            <option value="">Not sure</option>
            {[...new Set([...GPU_SUPPLY_OPTIONS, ...(computer.supplyWatts ? [computer.supplyWatts] : [])])]
              .sort((a, b) => a - b)
              .map(watts => (
                <option key={watts} value={watts}>
                  {watts} W
                </option>
              ))}
          </select>
        </label>
        <label className="col-span-2 flex flex-col gap-1">
          Has a spare 6- or 8-pin graphics power cable
          <select
            value={computer.hasCable === null ? 'unknown' : computer.hasCable ? 'yes' : 'no'}
            onChange={event => edit({ hasCable: CABLE_VALUES[event.target.value as keyof typeof CABLE_VALUES] })}
            className={FIELD_CLASS}
          >
            <option value="unknown">Not sure</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </label>
        <label className="col-span-2 flex cursor-pointer items-center gap-2 text-fg">
          <input
            type="checkbox"
            checked={computer.lowProfileOnly}
            onChange={event => edit({ lowProfileOnly: event.target.checked })}
            className="size-4 accent-accent"
          />
          Slim case, low-profile cards only
        </label>
      </div>
      {isComputerKnown(computer) && (
        <button
          type="button"
          onClick={() => onChange(UNKNOWN_COMPUTER, null)}
          className="cursor-pointer self-start text-sm text-link hover:underline"
        >
          Clear computer
        </button>
      )}
    </div>
  );
};
