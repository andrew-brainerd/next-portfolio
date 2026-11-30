import { getExecutedOrders } from '@/api/kalshi';
import { EmptyState, Row, RowList, SectionTitle, SidePill } from '@/components/kalshi/PortfolioUI';
import { KalshiOrder } from '@/types/kalshi';
import { describeOrder } from '@/utils/kalshi';

export const metadata = {
  title: 'Kalshme - Orders',
  description: 'View your Kalshi orders'
};

const formatDate = (dateString: string | null): string =>
  dateString
    ? new Date(dateString).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : '—';

interface OrderRowProps {
  order: KalshiOrder;
}

const OrderRow = ({ order }: OrderRowProps) => (
  <Row>
    <div className="min-w-0 flex-1">
      <p className="flex items-center gap-2 font-medium text-fg">
        <SidePill side={order.side} />
        <span className="truncate tabular-nums">{describeOrder(order)}</span>
      </p>
      <p className="mt-1 truncate font-mono text-xs text-subtle">{order.ticker}</p>
    </div>
    <div className="shrink-0 text-right">
      <p className="text-sm tabular-nums text-fg">{formatDate(order.created_time)}</p>
      <p className="text-xs text-muted capitalize">{order.type}</p>
    </div>
  </Row>
);

export default async function OrdersPage() {
  const orders = await getExecutedOrders();

  if (orders.length === 0) {
    return <EmptyState title="No orders yet" />;
  }

  return (
    <>
      <SectionTitle>
        {orders.length} {orders.length === 1 ? 'order' : 'orders'}
      </SectionTitle>
      <RowList>
        {orders.map(order => (
          <OrderRow key={order.order_id} order={order} />
        ))}
      </RowList>
    </>
  );
}
