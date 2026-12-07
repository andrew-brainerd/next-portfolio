'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { removeTourBooking, saveTourBooking } from '@/api/zillow';
import { Button } from '@/components/Button';
import type { TourBooking, TourDaySettings } from '@/types/zillow';
import { formatTourDate } from '@/utils/zillowTour';

const NOTE_MAX = 300;

const INPUT =
  'rounded-lg border border-line bg-surface px-3 py-2 text-base text-fg placeholder:text-subtle focus:border-focus focus:outline-none';

interface TourBookingFormProps {
  address: string;
  booking: TourBooking | null;
  days: TourDaySettings[];
  // Filled in for a new booking: the day and time the plan suggests
  suggested: { date: string; time: string };
  onDone: () => void;
}

export const TourBookingForm = ({ address, booking, days, suggested, onDone }: TourBookingFormProps) => {
  const router = useRouter();
  const [date, setDate] = useState(booking?.date ?? suggested.date);
  const [time, setTime] = useState(booking?.time ?? suggested.time);
  const [note, setNote] = useState(booking?.note ?? '');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finish = async (request: Promise<{ ok: boolean; message?: string } | null>) => {
    setPending(true);
    setError(null);
    const result = await request.catch(() => null);
    setPending(false);
    if (!result?.ok) return setError(result?.message ?? 'Couldn’t save. Try again.');
    router.refresh();
    onDone();
  };

  return (
    <form
      onSubmit={event => {
        event.preventDefault();
        if (time) finish(saveTourBooking(address, { date, time, note: note.trim() }));
      }}
      className="mt-2 flex flex-col gap-2 rounded-lg border border-line bg-surface p-3"
    >
      <p className="text-sm font-medium text-fg">{booking ? 'Change the booking' : 'We booked a viewing'}</p>
      <div className="flex flex-wrap gap-2">
        <select
          value={date}
          onChange={event => setDate(event.target.value)}
          aria-label="Day"
          className={`cursor-pointer ${INPUT}`}
        >
          {days.map(day => (
            <option key={day.date} value={day.date}>
              {formatTourDate(day.date)}
            </option>
          ))}
        </select>
        <input
          type="time"
          value={time}
          onChange={event => setTime(event.target.value)}
          required
          aria-label="Time"
          className={INPUT}
        />
      </div>
      <input
        value={note}
        onChange={event => setNote(event.target.value)}
        maxLength={NOTE_MAX}
        placeholder="Note (who to ask for, door code…)"
        aria-label="Note"
        className={INPUT}
      />
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" disabled={pending || !time}>
          {pending ? 'Saving…' : 'Save'}
        </Button>
        {booking && (
          <Button variant="danger" size="sm" disabled={pending} onClick={() => finish(removeTourBooking(address))}>
            Remove booking
          </Button>
        )}
        <Button variant="ghost" size="sm" disabled={pending} onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  );
};
