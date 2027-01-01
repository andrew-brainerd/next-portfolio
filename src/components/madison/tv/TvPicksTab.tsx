import { FreeSyncBadge } from '@/components/madison/tv/FreeSyncBadge';
import { TvCompareTable } from '@/components/madison/tv/TvCompareTable';
import { TvThumb } from '@/components/madison/tv/TvSet';
import { TvPriorities } from '@/components/madison/tv/TvShelfPicker';
import { TvStores } from '@/components/madison/tv/TvStores';
import { TvProsCons } from '@/components/madison/tv/TvUI';
import { CURRENT_TV, MADISON_TVS, TV_CEILING, TV_SALES_TAX, TV_TIERS } from '@/constants/madisonTv';
import type { TvPick, TvShowroomState } from '@/types/madisonTv';
import { closeCall, fitsCeiling, formatTvPrice, recommendTvs, tierOf, tradeOffs, withTax } from '@/utils/madisonTv';

const CHART_MAX = 2300;
const share = (dollars: number) => `${(100 * dollars) / CHART_MAX}%`;
const dollars = (amount: number) => `$${Math.round(amount).toLocaleString('en-US')}`;
const shortName = ({ tv }: TvPick) => `${tv.brand} ${tv.model.split(' /')[0]}`;

interface PriceBarProps {
  pick: TvPick;
  best: boolean;
  onShow: () => void;
}

const PriceBar = ({ pick, best, onShow }: PriceBarProps) => {
  const price = pick.price ?? 0;
  const total = withTax(price);
  const over = !fitsCeiling(pick);
  return (
    <li className="grid gap-x-5 gap-y-1 sm:grid-cols-[15rem_minmax(0,1fr)] sm:items-center">
      <button
        type="button"
        onClick={onShow}
        className="min-h-11 cursor-pointer text-left hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
      >
        <span className="block font-semibold text-fg">
          {shortName(pick)} {pick.tv.size}&quot;
        </span>
        <span className="block text-sm text-muted">
          {best ? 'Recommended' : `Best pick: ${TV_TIERS[tierOf(price)].label}`} · match {pick.score}
        </span>
      </button>
      <div>
        <div className="relative flex h-9 overflow-hidden rounded-md bg-surface-raised">
          <div className={over ? 'bg-danger' : 'bg-accent'} style={{ width: share(price) }} />
          <div className={`opacity-50 ${over ? 'bg-danger' : 'bg-accent'}`} style={{ width: share(total - price) }} />
          <div className="absolute inset-y-0 w-0.5 bg-fg" style={{ left: share(TV_CEILING) }} />
        </div>
        <p className="mt-1 text-sm text-muted">
          <span className="font-semibold text-fg">{formatTvPrice(price)}</span>, {formatTvPrice(total)} with tax
          {over && `. That is ${dollars(total - TV_CEILING)} over your ceiling`}
        </p>
      </div>
    </li>
  );
};

interface StepUpProps {
  from: TvPick;
  to: TvPick;
}

const StepUp = ({ from, to }: StepUpProps) => {
  const { gains, losses } = tradeOffs(from.tv, to.tv);
  return (
    <li className="rounded-2xl border border-line bg-surface p-5">
      <p className="font-oswald text-3xl text-link">+{dollars((to.price ?? 0) - (from.price ?? 0))}</p>
      <h3 className="mb-3 font-semibold text-fg">
        {shortName(from)} to {shortName(to)}
      </h3>
      <TvProsCons
        pros={gains.length > 0 ? gains : ['Nothing on this list improves']}
        cons={losses.length > 0 ? losses : ['Nothing on this list gets worse']}
      />
    </li>
  );
};

interface TvPicksTabProps {
  state: TvShowroomState;
  onChange: (change: Partial<TvShowroomState>) => void;
  onShow: (id: string) => void;
}

export const TvPicksTab = ({ state, onChange, onShow }: TvPicksTabProps) => {
  const { best, contenders } = recommendTvs(MADISON_TVS, state.weights);
  const close = best && closeCall(best, contenders);

  return (
    <div className="flex flex-col gap-12">
      {best && (
        <section className="grid items-center gap-6 lg:grid-cols-2 lg:gap-10">
          <TvThumb tv={best.tv} night={state.night} className="w-full drop-shadow-2xl" />
          <div>
            <p className="text-muted">Recommended for you</p>
            <h2 className="font-oswald text-4xl text-fg sm:text-5xl">
              {best.tv.brand} {best.tv.size}&quot; {best.tv.model}
            </h2>
            <FreeSyncBadge tv={best.tv} className="mt-3" />
            <p className="mt-3 mb-4 text-fg">
              It’s your best match, at {best.score} out of 100, that stays under {dollars(TV_CEILING)} with tax.
              {close &&
                ` It’s close: the ${shortName(close)} scores ${close.score} for ${dollars((best.price ?? 0) - (close.price ?? 0))} less.`}
            </p>
            <TvStores tv={best.tv} />
            <div className="my-5">
              <TvProsCons pros={best.tv.pros} cons={best.tv.cons} />
            </div>
            <button
              type="button"
              onClick={() => onShow(best.tv.id)}
              className="min-h-11 cursor-pointer rounded-full bg-accent px-5 font-medium text-on-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              See it in the room
            </button>
          </div>
        </section>
      )}

      <TvPriorities weights={state.weights} onChange={onChange} />

      <section>
        <h2 className="font-oswald text-3xl text-fg">Price</h2>
        <p className="mt-1 mb-5 text-muted">
          The best match in each budget. The paler end is {TV_SALES_TAX * 100}% sales tax, and the line marks{' '}
          {dollars(TV_CEILING)}.
        </p>
        <ul className="flex flex-col gap-5">
          {contenders.map(pick => (
            <PriceBar
              key={pick.tv.id}
              pick={pick}
              best={pick.tv.id === best?.tv.id}
              onShow={() => onShow(pick.tv.id)}
            />
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-oswald text-3xl text-fg">Features</h2>
        <p className="mt-1 mb-4 text-muted">
          Your current TV against the top picks. The best value in each row is highlighted.
        </p>
        <TvCompareTable
          tvs={[CURRENT_TV, ...contenders.map(({ tv }) => tv)]}
          weights={state.weights}
          night={state.night}
        />
      </section>

      <section>
        <h2 className="mb-4 font-oswald text-3xl text-fg">What spending more gets you</h2>
        <ol className="grid gap-4 lg:grid-cols-3">
          {contenders.slice(1).map((pick, i) => (
            <StepUp key={pick.tv.id} from={contenders[i]} to={pick} />
          ))}
        </ol>
      </section>
    </div>
  );
};
