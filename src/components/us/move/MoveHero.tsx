import type { MoveBudget, MoveSettings } from '@/types/move';
import { daysBetween, formatLongDate, formatMoney } from '@/utils/move';
import { ProgressRing, TruckIcon } from '@/components/us/move/MoveUI';

interface MoveHeroProps {
  settings: MoveSettings;
  today: string;
  progress: { done: number; total: number; percent: number };
  budget: MoveBudget;
  onEditSettings: () => void;
}

const countdownText = (settings: MoveSettings, today: string) => {
  if (!settings.moveDate) return null;
  const days = daysBetween(today, settings.moveDate);
  if (days > 1) return { value: String(days), unit: 'days to go' };
  if (days === 1) return { value: '1', unit: 'day to go' };
  if (days === 0) return { value: 'Today', unit: 'is moving day' };
  return { value: String(-days), unit: days === -1 ? 'day in Madison' : 'days in Madison' };
};

export const MoveHero = ({ settings, today, progress, budget, onEditSettings }: MoveHeroProps) => {
  const countdown = countdownText(settings, today);
  const overBudget = budget.actual > budget.estimated && budget.estimated > 0;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-line bg-surface">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-accent-soft opacity-60" />
      <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onEditSettings}
            className="group flex w-full cursor-pointer items-center gap-3 text-left text-sm font-semibold tracking-wide text-muted uppercase"
          >
            <span className="truncate">{settings.origin}</span>
            <span aria-hidden className="relative flex min-w-12 flex-1 items-center text-link">
              <span className="h-0 w-full border-t-2 border-dashed border-current opacity-50" />
              <span className="absolute left-1/2 -translate-x-1/2 rounded-full border border-line bg-surface p-1.5 transition-transform group-hover:translate-x-1">
                <TruckIcon className="h-4 w-4" />
              </span>
            </span>
            <span className="truncate">{settings.destination}</span>
          </button>

          {countdown ? (
            <div className="mt-5 flex flex-wrap items-baseline gap-x-3">
              <span className="font-oswald text-7xl leading-none text-fg sm:text-8xl">{countdown.value}</span>
              <span className="font-oswald text-2xl text-muted">{countdown.unit}</span>
            </div>
          ) : (
            <div className="mt-5">
              <p className="font-oswald text-4xl text-fg sm:text-5xl">When’s moving day?</p>
            </div>
          )}

          <button
            type="button"
            onClick={onEditSettings}
            className="mt-3 cursor-pointer text-sm text-link hover:underline"
          >
            {settings.moveDate ? formatLongDate(settings.moveDate) : 'Set the move date'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-6 sm:flex-nowrap">
          <div className="relative shrink-0">
            <ProgressRing percent={progress.percent} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-oswald text-3xl text-fg">{progress.percent}%</span>
              <span className="text-xs text-subtle">
                {progress.done} of {progress.total}
              </span>
            </div>
          </div>
          <dl className="grid min-w-0 flex-1 grid-cols-3 gap-4 sm:grid-cols-1 sm:gap-3">
            <div>
              <dt className="text-xs tracking-wide text-subtle uppercase">Estimated</dt>
              <dd className="font-oswald text-2xl text-fg">{formatMoney(budget.estimated)}</dd>
            </div>
            <div>
              <dt className="text-xs tracking-wide text-subtle uppercase">Spent</dt>
              <dd className={`font-oswald text-2xl ${overBudget ? 'text-danger' : 'text-fg'}`}>
                {formatMoney(budget.actual)}
              </dd>
            </div>
            <div>
              <dt className="text-xs tracking-wide text-subtle uppercase">Left to spend</dt>
              <dd className="font-oswald text-2xl text-fg">{formatMoney(budget.remaining)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
};
