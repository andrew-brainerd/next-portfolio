'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { getTourDrives } from '@/api/zillow';
import { Button } from '@/components/Button';
import { zillowPropertyRoute } from '@/constants/routes';
import { TourBookingForm } from '@/components/zillow/TourBookingForm';
import {
  ZILLOW_TOUR_DEFAULTS,
  ZILLOW_TOUR_FIRST_DAY,
  ZILLOW_TOUR_HOTEL,
  ZILLOW_TOUR_KEY,
  ZILLOW_TOUR_TOP
} from '@/constants/zillow';
import { useLocalJson } from '@/hooks/useLocalJson';
import type {
  TourBookings,
  TourDay,
  TourDaySettings,
  TourDrives,
  TourSettings,
  ZillowProperty
} from '@/types/zillow';
import { formatRent, shortAddress } from '@/utils/zillow';
import {
  appleMapsLink,
  directionsLinks,
  formatClock,
  formatDuration,
  formatTourDate,
  minutesToTime,
  planTour,
  timeToMinutes,
  topHomes,
  tourChecklist
} from '@/utils/zillowTour';

const INPUT =
  'rounded-lg border border-line bg-surface-raised px-3 py-2 text-base text-fg placeholder:text-subtle focus:border-focus focus:outline-none';

interface TourPlannerProps {
  properties: ZillowProperty[];
  bookings: TourBookings;
}

interface AppleMapsLinkProps {
  from: string;
  to: string;
}

const AppleMapsLink = ({ from, to }: AppleMapsLinkProps) => (
  <a href={appleMapsLink(from, to)} target="_blank" rel="noreferrer" className="text-link hover:underline">
    Apple Maps ↗
  </a>
);

const RankChip = ({ rank }: { rank: number | null }) =>
  rank != null ? (
    <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-on-accent">#{rank}</span>
  ) : (
    <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-xs text-subtle">Unranked</span>
  );

interface DayPlanProps {
  day: TourDay;
  label: string;
  startAddress: string;
  days: TourDaySettings[];
}

const DayPlan = ({ day, label, startAddress, days }: DayPlanProps) => {
  const [booking, setBooking] = useState<string | null>(null);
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
        <h2 className="font-oswald text-2xl text-fg">
          {formatTourDate(day.date)} <span className="text-base text-muted">· {label}</span>
        </h2>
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
        <p className="mt-3 text-muted">Nothing planned for this day.</p>
      ) : (
        <ol className="mt-4">
          {day.stops.map((stop, index) => (
            <li key={stop.property.id}>
              {(index > 0 || startAddress) && (
                <p className="py-1.5 pl-[5.25rem] text-xs text-subtle">
                  {stop.driveMinutes} min drive{index === 0 ? ' from the hotel' : ''}
                  {stop.waitMinutes > 0 && <> · {stop.waitMinutes} min to spare</>} ·{' '}
                  <AppleMapsLink
                    from={index === 0 ? startAddress : day.stops[index - 1].property.address}
                    to={shortAddress(stop.property.address)}
                  />
                </p>
              )}
              <div className="flex items-start gap-3">
                <span className="w-[4.5rem] shrink-0 pt-0.5 text-right text-sm font-semibold whitespace-nowrap tabular-nums text-fg">
                  {formatClock(stop.arrive)}
                </span>
                <div className="flex min-w-0 flex-1 gap-3 rounded-lg bg-surface-raised p-2">
                  {stop.property.image && (
                    <Image
                      src={stop.property.image}
                      alt=""
                      width={120}
                      height={80}
                      className="aspect-[3/2] w-24 shrink-0 rounded-md object-cover sm:w-30"
                    />
                  )}
                  <div className="min-w-0 flex-1 py-0.5 pr-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={zillowPropertyRoute(stop.property.id)}
                        className="min-w-0 font-medium text-link hover:underline"
                      >
                        {shortAddress(stop.property.address)}
                      </Link>
                      <RankChip rank={stop.property.rank} />
                    </div>
                    <p className="mt-0.5 text-sm text-muted">
                      {formatRent(stop.property.monthlyRent || stop.property.price)} · until {formatClock(stop.leave)}
                    </p>
                    {stop.booking ? (
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                        <span className="rounded-full bg-success/15 px-2 py-0.5 text-xs font-semibold text-success">
                          Booked {formatClock(timeToMinutes(stop.booking.time) ?? stop.arrive)}
                        </span>
                        {stop.lateMinutes > 0 && (
                          <span className="text-xs font-semibold text-danger">
                            {stop.lateMinutes} min late from the stop before
                          </span>
                        )}
                        {stop.booking.note && <span className="text-muted">{stop.booking.note}</span>}
                        <button
                          type="button"
                          onClick={() => setBooking(booking === stop.property.id ? null : stop.property.id)}
                          className="cursor-pointer text-xs text-link hover:underline"
                        >
                          Change
                        </button>
                      </p>
                    ) : (
                      booking !== stop.property.id && (
                        <button
                          type="button"
                          onClick={() => setBooking(stop.property.id)}
                          className="mt-1 cursor-pointer text-sm font-medium text-link hover:underline"
                        >
                          + We booked this
                        </button>
                      )
                    )}
                    {booking === stop.property.id && (
                      <TourBookingForm
                        address={shortAddress(stop.property.address)}
                        booking={stop.booking}
                        days={days}
                        suggested={{ date: day.date, time: minutesToTime(stop.arrive) }}
                        onDone={() => setBooking(null)}
                      />
                    )}
                  </div>
                </div>
              </div>
            </li>
          ))}
          {startAddress && (
            <li className="py-1.5 pl-[5.25rem] text-xs text-subtle">
              {day.returnDriveMinutes} min drive back to the hotel · {formatClock(day.finishMinutes)} ·{' '}
              <AppleMapsLink from={day.stops[day.stops.length - 1].property.address} to={startAddress} />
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
              Google Maps route{links.length > 1 ? ` part ${index + 1}` : ''} ↗
            </a>
          ))}
        </div>
      )}
    </section>
  );
};

export const TourPlanner = ({ properties, bookings }: TourPlannerProps) => {
  const [stored, setStored] = useLocalJson<TourSettings>(ZILLOW_TOUR_KEY);
  const settings = useMemo(() => ({ ...ZILLOW_TOUR_DEFAULTS, ...stored }), [stored]);
  const [drives, setDrives] = useState<TourDrives | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHomes, setShowHomes] = useState(false);

  const update = (patch: Partial<TourSettings>) => setStored({ ...settings, ...patch });
  const updateDay = (index: number, patch: Partial<TourDaySettings>) =>
    update({ days: settings.days.map((day, i) => (i === index ? { ...day, ...patch } : day)) });

  const loadDrives = useCallback(async () => {
    setPending(true);
    setError(null);
    const result = await getTourDrives(ZILLOW_TOUR_HOTEL.address).catch(() => null);
    setPending(false);
    if (result?.ok) setDrives(result.data);
    else setError(result?.message ?? 'Couldn’t get drive times. Try again.');
  }, []);

  useEffect(() => {
    loadDrives();
  }, [loadDrives]);

  const plan = useMemo(
    () => (drives ? planTour(properties, drives, settings, bookings) : null),
    [drives, properties, settings, bookings]
  );

  const skipped = new Set(settings.skipped);
  const checklist = tourChecklist(properties, settings.skipped);
  const inTop = topHomes(properties, settings.skipped).length;
  const settingsSummary = [
    ZILLOW_TOUR_HOTEL.name,
    `${settings.viewMinutes} min per home`,
    ...settings.days.map(
      day =>
        `${formatTourDate(day.date).split(',')[0].slice(0, 3)} ${formatClock(timeToMinutes(day.start) ?? 540)}–${formatClock(timeToMinutes(day.end) ?? 1020)}`
    ),
    `top ${ZILLOW_TOUR_TOP} (${inTop})`
  ].join(' · ');
  const dayLabels = [`top ${ZILLOW_TOUR_FIRST_DAY}`, `${ZILLOW_TOUR_FIRST_DAY + 1} to ${ZILLOW_TOUR_TOP}`];

  return (
    <div className="flex flex-col gap-5">
      <details className="group rounded-xl border border-line bg-surface">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <span className="text-sm font-medium text-fg">Settings</span>
            <span className="ml-2 text-sm text-muted">{settingsSummary}</span>
          </span>
          <svg
            className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            aria-hidden
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
          </svg>
        </summary>
        <div className="flex flex-wrap items-start gap-x-8 gap-y-5 border-t border-line p-4">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-fg">Start and end</p>
            <p className="text-sm text-fg">{ZILLOW_TOUR_HOTEL.name}</p>
            <p className="text-sm text-muted">{ZILLOW_TOUR_HOTEL.address}</p>
          </div>
          <label className="flex flex-col gap-1 text-sm font-medium text-fg">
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
              className={`w-24 ${INPUT}`}
            />
          </label>
          {settings.days.map((day, index) => (
            <fieldset key={day.date}>
              <legend className="mb-1 text-sm font-medium text-fg">{formatTourDate(day.date)}</legend>
              <div className="flex items-center gap-2 text-sm text-muted">
                <input
                  type="time"
                  aria-label={`${formatTourDate(day.date)} start`}
                  value={day.start}
                  onChange={event => event.target.value && updateDay(index, { start: event.target.value })}
                  className={`w-32 sm:w-36 ${INPUT}`}
                />
                to
                <input
                  type="time"
                  aria-label={`${formatTourDate(day.date)} end`}
                  value={day.end}
                  onChange={event => event.target.value && updateDay(index, { end: event.target.value })}
                  className={`w-32 sm:w-36 ${INPUT}`}
                />
              </div>
            </fieldset>
          ))}
          <div className="basis-full border-t border-line pt-4">
            <button
              type="button"
              aria-expanded={showHomes}
              onClick={() => setShowHomes(show => !show)}
              className="flex w-full cursor-pointer items-center justify-between text-sm font-medium text-fg"
            >
              Our top {ZILLOW_TOUR_TOP} ({inTop})
              <span aria-hidden className="text-subtle">
                {showHomes ? '−' : '+'}
              </span>
            </button>
            {showHomes && (
              <ul className="mt-3 flex flex-col gap-1.5">
                {checklist.map(property => (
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
                      <span className="min-w-0 flex-1 truncate">{shortAddress(property.address)}</span>
                      <RankChip rank={property.rank} />
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="basis-full text-xs text-subtle">
            {inTop < ZILLOW_TOUR_TOP && <>Only {inTop} ranked homes with a street address are in. </>}
            The top {ZILLOW_TOUR_FIRST_DAY} go on the first day and the next {ZILLOW_TOUR_TOP - ZILLOW_TOUR_FIRST_DAY} on
            the second; a booked home goes on its booked day. Leaving a home out, or one with no street address, brings in the next one. Set ranks on the{' '}
            <Link href="/zillow" className="text-link hover:underline">
              home cards
            </Link>
            .
          </p>
        </div>
      </details>

      <div className="flex min-w-0 flex-col gap-5">
        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4">
            <p className="text-danger">{error}</p>
            <Button variant="secondary" size="sm" disabled={pending} onClick={loadDrives}>
              Try again
            </Button>
          </div>
        )}
        {!plan && !error && <p className="text-muted">Getting drive times…</p>}
        {plan && (
          <>
            {plan.days.map((day, index) => (
              <DayPlan
                key={day.date}
                day={day}
                label={dayLabels[index] ?? `day ${index + 1}`}
                startAddress={ZILLOW_TOUR_HOTEL.address}
                days={settings.days}
              />
            ))}
            {(plan.leftOver.length > 0 || plan.noAddress.length > 0) && (
              <section className="rounded-xl border border-line bg-surface p-4 sm:p-5">
                <h2 className="font-oswald text-xl text-fg">Not on the plan</h2>
                <ul className="mt-2 flex flex-col gap-1.5">
                  {[...plan.leftOver, ...plan.noAddress].map(property => (
                    <li key={property.id} className="flex items-center gap-2 text-sm">
                      <Link href={zillowPropertyRoute(property.id)} className="min-w-0 flex-1 text-link hover:underline">
                        {shortAddress(property.address)}
                      </Link>
                      <span className="text-subtle">
                        {plan.noAddress.includes(property) ? 'no street address' : 'booked for another day'}
                      </span>
                      <RankChip rank={property.rank} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <p className="text-xs text-subtle">
              Drive times are without traffic. Unbooked times are suggestions to ask each landlord for.
            </p>
          </>
        )}
      </div>
    </div>
  );
};
