import type { MadisonTv } from '@/types/madisonTv';
import { formatTvPrice, tvStoreUrls } from '@/utils/madisonTv';

interface StoreProps {
  name: string;
  price?: number;
  url: string;
  empty: string;
  note?: React.ReactNode;
}

const Store = ({ name, price, url, empty, note }: StoreProps) => (
  <div className="bg-surface p-3">
    <p className="text-xs text-muted">{name}</p>
    <a href={url} target="_blank" rel="noreferrer" className="font-oswald text-lg text-link hover:underline sm:text-xl">
      {price === undefined ? empty : formatTvPrice(price)}
    </a>
    {note && <p className="text-xs text-muted">{note}</p>}
  </div>
);

interface TvStoresProps {
  tv: MadisonTv;
}

export const TvStores = ({ tv }: TvStoresProps) => {
  const urls = tvStoreUrls(tv);
  const { costco, bestBuy, amazon } = tv;
  return (
    <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line">
      <Store
        name="Costco"
        price={costco?.price}
        url={urls.costco}
        empty="Not found"
        note={
          costco &&
          `${costco.noCoverage ? 'No 5-year coverage' : '5-year coverage'}${costco.until ? `, until ${costco.until}` : ''}`
        }
      />
      <Store name="Best Buy" price={bestBuy} url={urls.bestBuy} empty={tv.unavailable ? 'Unavailable' : 'Not found'} />
      <Store
        name="Amazon"
        price={amazon?.price}
        url={urls.amazon}
        empty="Check price"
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
