'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { getTourDrives } from '@/api/zillow';
import { Button } from '@/components/Button';
import { zillowPropertyRoute } from '@/constants/routes';
import { ZILLOW_TOUR_DEFAULTS, ZILLOW_TOUR_KEY } from '@/constants/zillow';
import { useLocalJson } from '@/hooks/useLocalJson';
import type { TourDay, TourDaySettings, TourDrives, TourSettings, ZillowProperty } from '@/types/zillow';
import { formatRent } from '@/utils/zillow';
import {
  directionsLinks,
  formatClock,
  formatDuration,
  formatTourDate,
  planTour,
  tourOrder
} from '@/utils/zillowTour';

const INPUT =
  'rounded-lg border border-line bg-surface-raised px-3 py-2 text-base text-fg placeholder:text-subtle focus:border-focus focus:outline-none';

interface TourPlannerProps {
  properties: ZillowProperty[];
}

const RankChip = ({ rank }: { rank: number | null }) =>
  rank != null ? (
    <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-on-accent">#{rank}</span>
  ) : (
    <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-xs text-subtle">Unranked</span>
  );

interface DayPlanProps {
  day: TourDay;
  startAddress: string;
}

const DayPlan = ({ day, startAddress }: DayPlanProps) => {
  const addresses = [
    ...(startAddress ? [startAddress] : []),
    ...day.stops.map(stop => stop.property.address),
    ...(startAddress ? [startAddress] : [])
  ];
  const links = directionsLinks(addresses);
  const late = day.finishMinutes > day.endMinutes;

  return (
    <section className="rounded-xl border border-line bg-surface p-4 sm:p-5">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-oswald text-2xl text-fg">{formatTourDate(day.date)}</h2>
        <p className={`text-sm ${late ? 'text-danger' : 'text-muted'}`}>
          {day.stops.length} {day.stops.length === 1 ? 'home' : 'homes'}
          {day.stops.length > 0 && (
            <>
              {' '}
              · done by {formatClock(day.finishMinutes)} · {formatDuration(day.driveMinutes)} driving
            </>
          )}
        </p>
      </header>

      {day.stops.length === 0 ? (
        <p className="mt-3 text-muted">Nothing left for this day.</p>
      ) : (
        <ol className="mt-4">
          {day.stops.map((stop, index) => (
            <li key={stop.property.id}>
              {(index > 0 || startAddress) && (
                <p className="py-1.5 pl-[5.25rem] text-xs text-subtle">
                  {stop.driveMinutes} min drive{index === 0 ? ' from the start' : ''}
                </p>
              )}
              <div className="flex items-start gap-3">
                <span className="w-[4.5rem] shrink-0 pt-0.5 text-right text-sm font-semibold whitespace-nowrap tabular-nums text-fg">
                  {formatClock(stop.arrive)}
                </span>
                <div className="min-w-0 flex-1 rounded-lg bg-surface-raised px-3 py-2">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={zillowPropertyRoute(stop.property.id)}
                      className="min-w-0 font-medium text-link hover:underline"
                    >
                      {stop.property.address}
                    </Link>
                    <RankChip rank={stop.property.rank} />
                  </div>
                  <p className="mt-0.5 text-sm text-muted">
                    {formatRent(stop.property.monthlyRent || stop.property.price)} · until {formatClock(stop.leave)}
                  </p>
                </div>
              </div>
            </li>
          ))}
          {startAddress && (
            <li className="py-1.5 pl-[5.25rem] text-xs text-subtle">
              {day.returnDriveMinutes} min drive back · {formatClock(day.finishMinutes)}
            </li>
          )}
        </ol>
      )}

      {links.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {links.map((link, index) => (
            <a
              key={link}
              href={link}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-line px-3 py-1 text-sm text-link hover:bg-surface-raised"
            >
              Directions{links.length > 1 ? ` part ${index + 1}` : ''} ↗
            </a>
          ))}
        </div>
      )}
    </section>
  );
};

export const TourPlanner = ({ properties }: TourPlannerProps) => {
  const [stored, setStored] = useLocalJson<TourSettings>(ZILLOW_TOUR_KEY);
  const settings = useMemo(() => ({ ...ZILLOW_TOUR_DEFAULTS, ...stored }), [stored]);
  const [startInput, setStartInput] = useState<string | null>(null);
  const [drives, setDrives] = useState<TourDrives | null>(null);
  const [routedStart, setRoutedStart] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHomes, setShowHomes] = useState(false);

  const update = (patch: Partial<TourSettings>) => setStored({ ...settings, ...patch });
  const updateDay = (index: number, patch: Partial<TourDaySettings>) =>
    update({ days: settings.days.map((day, i) => (i === index ? { ...day, ...patch } : day)) });

  const latest = useRef(0);
  const loadDrives = useCallback(async (start: string) => {
    const request = ++latest.current;
    setPending(true);
    setError(null);
    const result = await getTourDrives(start).catch(() => null);
    // A newer request (e.g. the saved start arriving from the browser) wins
    if (request !== latest.current) return;
    setPending(false);
    if (result?.ok) {
      setDrives(result.data);
      setRoutedStart(start.trim());
    } else {
      setError(result?.message ?? 'Couldn’t get drive times. Try again.');
    }
  }, []);

  // Reroutes when the saved start changes, including when it first loads from the browser
  useEffect(() => {
    loadDrives(settings.start);
  }, [loadDrives, settings.start]);

  const ordered = useMemo(() => tourOrder(properties), [properties]);
  const plan = useMemo(
    () => (drives ? planTour(ordered, drives, { ...settings, start: routedStart }) : null),
    [drives, ordered, settings, routedStart]
  );
  const startUnreachable =
    !!drives && drives.points.includes('start') && drives.seconds[drives.points.indexOf('start')].every(s => s === null || s === 0);

  const skipped = new Set(settings.skipped);
  const rankedCount = properties.filter(property => property.rank != null).length;
  const startValue = startInput ?? settings.start;

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr] lg:items-start">
      <aside className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-4 lg:sticky lg:top-4">
        <form
          className="flex flex-col gap-2"
          onSubmit={event => {
            event.preventDefault();
            const start = startValue.trim();
            setStartInput(null);
            if (start === settings.start) loadDrives(start);
            else update({ start });
          }}
        >
          <label htmlFor="tour-start" className="text-sm font-medium text-fg">
            Start and end at
          </label>
          <div className="flex gap-2">
            <input
              id="tour-start"
              value={startValue}
              onChange={event => setStartInput(event.target.value)}
              maxLength={200}
              placeholder="Hotel address (optional)"
              className={`min-w-0 flex-1 ${INPUT}`}
            />
            <Button type="submit" disabled={pending}>
              {pending ? 'Routing…' : 'Route'}
            </Button>
          </div>
          {startUnreachable && (
            <p className="text-sm text-danger">Google couldn’t find drives from that address. Check it and try again.</p>
          )}
        </form>

        <label className="flex items-center justify-between gap-3 text-sm font-medium text-fg">
          Minutes at each home
          <input
            type="number"
            min={10}
            max={120}
            step={5}
            value={settings.viewMinutes}
            onChange={event => {
              const minutes = Number(event.target.value);
              if (minutes >= 10 && minutes <= 120) update({ viewMinutes: minutes });
            }}
            className={`w-20 ${INPUT}`}
          />
        </label>

        {settings.days.map((day, index) => (
          <fieldset key={day.date} className="flex flex-col gap-1">
            <legend className="text-sm font-medium text-fg">{formatTourDate(day.date)}</legend>
            <div className="flex items-center gap-2 text-sm text-muted">
              <input
                type="time"
                aria-label={`${formatTourDate(day.date)} start`}
                value={day.start}
                onChange={event => event.target.value && updateDay(index, { start: event.target.value })}
                className={`min-w-0 flex-1 ${INPUT}`}
              />
              to
              <input
                type="time"
                aria-label={`${formatTourDate(day.date)} end`}
                value={day.end}
                onChange={event => event.target.value && updateDay(index, { end: event.target.value })}
                className={`min-w-0 flex-1 ${INPUT}`}
              />
            </div>
          </fieldset>
        ))}

        <div className="border-t border-line pt-4">
          <button
            type="button"
            aria-expanded={showHomes}
            onClick={() => setShowHomes(show => !show)}
            className="flex w-full cursor-pointer items-center justify-between text-sm font-medium text-fg"
          >
            Homes to see ({properties.length - skipped.size} of {properties.length})
            <span aria-hidden className="text-subtle">
              {showHomes ? '−' : '+'}
            </span>
          </button>
          {showHomes && (
            <ul className="mt-3 flex flex-col gap-1.5">
              {ordered.map(property => (
                <li key={property.id}>
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-fg">
                    <input
                      type="checkbox"
                      checked={!skipped.has(property.id)}
                      onChange={event =>
                        update({
                          skipped: event.target.checked
                            ? settings.skipped.filter(id => id !== property.id)
                            : [...settings.skipped, property.id]
                        })
                      }
                      className="h-4 w-4 shrink-0 accent-accent"
                    />
                    <span className="min-w-0 flex-1 truncate">{property.address}</span>
                    <RankChip rank={property.rank} />
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="text-xs text-subtle">
          {rankedCount === 0 ? 'No homes are ranked yet, so they go in listing order.' : `${rankedCount} ranked.`}{' '}
          The best-ranked homes go on the first day. Set ranks in the{' '}
          <Link href="/zillow?view=table" className="text-link hover:underline">
            table view
          </Link>{' '}
          on a computer.
        </p>
      </aside>

      <div className="flex min-w-0 flex-col gap-5">
        {error && (
          <p role="alert" className="rounded-xl border border-line bg-surface p-4 text-danger">
            {error}
          </p>
        )}
        {!plan && !error && <p className="text-muted">Getting drive times…</p>}
        {plan && (
          <>
            {plan.days.map(day => (
              <DayPlan key={day.date} day={day} startAddress={routedStart} />
            ))}
            {(plan.leftOver.length > 0 || plan.noAddress.length > 0) && (
              <section className="rounded-xl border border-line bg-surface p-4 sm:p-5">
                <h2 className="font-oswald text-xl text-fg">Didn’t fit</h2>
                <ul className="mt-2 flex flex-col gap-1.5">
                  {[...plan.leftOver, ...plan.noAddress].map(property => (
                    <li key={property.id} className="flex items-center gap-2 text-sm">
                      <Link href={zillowPropertyRoute(property.id)} className="min-w-0 flex-1 text-link hover:underline">
                        {property.address}
                      </Link>
                      {plan.noAddress.includes(property) && <span className="text-subtle">no street address</span>}
                      <RankChip rank={property.rank} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <p className="text-xs text-subtle">
              Drive times are without traffic. Times are suggestions to ask each landlord for.
            </p>
          </>
        )}
      </div>
    </div>
  );
};
