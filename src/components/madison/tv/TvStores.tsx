import type { MadisonTv } from '@/types/madisonTv';
import { formatTvPrice, tvBuyLinks, tvStoreUrls } from '@/utils/madisonTv';

interface StoreProps {
  name: string;
  price?: number;
  url: string;
  // Whether the link opens the product itself rather than a search
  direct: boolean;
  empty: string;
  note?: React.ReactNode;
}

const Store = ({ name, price, url, direct, empty, note }: StoreProps) => (
  <div className="flex flex-col bg-surface p-3">
    <p className="text-xs text-muted">{name}</p>
    <p className={`font-oswald text-lg sm:text-xl ${price === undefined ? 'text-muted' : 'text-fg'}`}>
      {price === undefined ? empty : formatTvPrice(price)}
    </p>
    {note && <p className="text-xs text-muted">{note}</p>}
    <div className="mt-auto pt-3">
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        aria-label={`${direct ? 'Buy at' : 'Search'} ${name} (opens in a new tab)`}
        className={`flex min-h-11 items-center justify-center rounded-full px-3 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
          direct ? 'bg-accent text-on-accent' : 'border border-line text-link'
        }`}
      >
        {direct ? 'Buy' : 'Search'}
      </a>
    </div>
  </div>
);

interface TvStoresProps {
  tv: MadisonTv;
}

export const TvStores = ({ tv }: TvStoresProps) => {
  const urls = tvStoreUrls(tv);
  const { costco, bestBuy, amazon } = tv;
  const stores = tvBuyLinks(tv).map(({ store }) => store);
  const sells = (store: string) => stores.includes(store);
  return (
    <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line">
      <Store
        name="Costco"
        price={costco?.price}
        url={urls.costco}
        direct={sells('Costco')}
        empty="Not found"
        note={
          costco &&
          `${costco.noCoverage ? 'No 5-year coverage' : '5-year coverage'}${costco.until ? `, until ${costco.until}` : ''}`
        }
      />
      <Store
        name="Best Buy"
        price={bestBuy}
        url={urls.bestBuy}
        direct={sells('Best Buy')}
        empty={tv.unavailable ? 'Unavailable' : 'Not found'}
      />
      <Store
        name="Amazon"
        price={amazon?.price}
        url={urls.amazon}
        direct={sells('Amazon')}
        empty="Not checked"
        note={
          amazon && (
            <a href={amazon.source} target="_blank" rel="noreferrer" className="underline hover:text-fg">
              Tracker, {amazon.checked}
            </a>
          )
        }
      />
    </div>
  );
};
