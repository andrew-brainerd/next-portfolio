import { Button } from '@/components/Button';
import { TvProsCons } from '@/components/madison/tv/TvUI';
import { MADISON_TVS, TV_BRAND_REPORTS, TV_LONGEVITY_SOURCE, TV_RELIABILITY_SOURCE } from '@/constants/madisonTv';

const LINK = 'text-link hover:underline';
const WEAK_RELIABILITY = 70;

interface TvBrandsTabProps {
  onShow: (id: string) => void;
}

export const TvBrandsTab = ({ onShow }: TvBrandsTabProps) => (
  <>
    <h2 className="font-oswald text-3xl text-fg">LG is the most reliable. TCL and Hisense give you more TV.</h2>
    <p className="mt-1 max-w-3xl text-muted">
      Consumer Reports’ predicted reliability by the end of year five, out of 100. It covers 121,881 TVs members bought
      from 2015 to 2025, so it describes whole brands and not these exact models.
    </p>
    <ul className="mt-5 flex flex-col gap-3">
      {TV_BRAND_REPORTS.map(({ brand, reliability }) => (
        <li key={brand} className="grid grid-cols-[5rem_minmax(0,1fr)_2rem] items-center gap-3 font-semibold text-fg">
          {brand}
          <span className="h-7 overflow-hidden rounded-md bg-surface-raised">
            <span
              className={`block h-full ${reliability < WEAK_RELIABILITY ? 'bg-danger' : 'bg-accent'}`}
              style={{ width: `${reliability}%` }}
            />
          </span>
          {reliability}
        </li>
      ))}
    </ul>
    <p className="mt-3 text-sm text-muted">
      Source:{' '}
      <a href={TV_RELIABILITY_SOURCE} target="_blank" rel="noreferrer" className={LINK}>
        Consumer Reports 2026 brand reliability
      </a>
      , in a reprint licensed by LG.
    </p>

    {TV_BRAND_REPORTS.map(({ brand, verdict, longevity, pros, cons, advice, source }) => (
      <section key={brand} className="mt-8 grid gap-x-10 gap-y-4 border-t border-line pt-8 md:grid-cols-[1fr_2.5fr]">
        <div>
          <h3 className="font-oswald text-4xl text-fg">{brand}</h3>
          <p className="mt-2 font-semibold text-fg">{verdict}</p>
          <p className="mt-2 text-sm text-muted">
            RTINGS longevity test: {longevity}. Small sample, from a{' '}
            <a href={TV_LONGEVITY_SOURCE} target="_blank" rel="noreferrer" className={LINK}>
              copy of the results
            </a>
            .
          </p>
        </div>
        <div className="flex flex-col gap-4">
          <TvProsCons pros={pros} cons={cons} />
          <p className="text-fg">
            {advice}{' '}
            {source && (
              <a href={source.url} target="_blank" rel="noreferrer" className={LINK}>
                {source.label}
              </a>
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            {MADISON_TVS.filter(tv => tv.brand === brand).map(tv => (
              <Button key={tv.id} variant="secondary" size="sm" onClick={() => onShow(tv.id)}>
                {tv.size}&quot; {tv.model}
              </Button>
            ))}
          </div>
        </div>
      </section>
    ))}

    <section className="mt-8 border-t border-line pt-8">
      <h3 className="font-oswald text-2xl text-fg">True of all five</h3>
      <p className="mt-2 max-w-3xl text-fg">
        Texas sued all five in December 2025 over automatic content recognition, which logs what is on your screen.
        Samsung and LG later agreed to ask for consent. Turn it off during setup whichever you buy.
      </p>
      <p className="mt-2 max-w-3xl text-fg">
        Published warranty lengths conflict, so confirm the term on your exact model. Costco’s bundles here bring the
        total to five years.
      </p>
    </section>
  </>
);
