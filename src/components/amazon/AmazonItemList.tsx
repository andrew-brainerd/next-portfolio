import { AmazonThumbnail } from '@/components/amazon/AmazonThumbnail';
import type { AmazonItem, AmazonView } from '@/types/amazon';
import { formatOrderDate, formatPrice, groupNameOf, productImageUrl, productUrl } from '@/utils/amazon';

interface AmazonItemListProps {
  items: AmazonItem[];
  view: AmazonView;
  showPrices: boolean;
  showGroup?: boolean;
}

export const AmazonItemList = ({ items, view, showPrices, showGroup = true }: AmazonItemListProps) => (
  <ul className="m-0 list-none divide-y divide-line rounded-xl border border-line bg-surface p-0">
    {items.map(item => {
      const url = productUrl(item);
      return (
        <li key={item.id} className="flex items-start gap-4 px-4 py-3">
          <AmazonThumbnail src={productImageUrl(item)} />
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-fg" title={item.name}>
              {url ? (
                <a href={url} target="_blank" rel="noreferrer" className="hover:text-link hover:underline">
                  {item.name}
                </a>
              ) : (
                item.name
              )}
            </p>
            <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-sm text-muted">
              <time dateTime={item.date}>{formatOrderDate(item.date)}</time>
              {showGroup && <span>{groupNameOf(item, view)}</span>}
              {item.quantity > 1 && <span>Qty {item.quantity}</span>}
              {item.store !== 'Amazon' && <span>{item.store}</span>}
              {item.cancelled && <span className="text-danger">Cancelled</span>}
            </p>
          </div>
          {showPrices && item.price !== undefined && (
            <span className={`shrink-0 tabular-nums ${item.cancelled ? 'text-subtle line-through' : 'text-fg'}`}>
              {formatPrice(item.price)}
            </span>
          )}
        </li>
      );
    })}
  </ul>
);
