import { getExecutedOrders } from '@/api/kalshi';
import { KalshiOrder } from '@/types/kalshi';

export const metadata = {
  title: 'Kalshme - Orders',
  description: 'View your Kalshi orders'
};

const formatPrice = (cents: number): string => {
  return `$${(cents / 100).toFixed(2)}`;
};

const formatDate = (dateString: string | null): string => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleString();
};

const OrdersTable = ({ orders }: { orders: KalshiOrder[] }) => {
  if (orders.length === 0) {
    return <p className="text-muted">No orders found.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-surface-raised text-left">
            <th className="p-3 border-b border-line">Ticker</th>
            <th className="p-3 border-b border-line">Side</th>
            <th className="p-3 border-b border-line">Action</th>
            <th className="p-3 border-b border-line">Type</th>
            <th className="p-3 border-b border-line">Price</th>
            <th className="p-3 border-b border-line">Qty</th>
            <th className="p-3 border-b border-line">Filled</th>
            <th className="p-3 border-b border-line">Remaining</th>
            <th className="p-3 border-b border-line">Created</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(order => (
            <tr key={order.order_id} className="hover:bg-surface-raised transition-colors">
              <td className="p-3 border-b border-line font-mono text-sm">{order.ticker}</td>
              <td className="p-3 border-b border-line">
                <span
                  className={`px-2 py-1 rounded text-xs font-semibold ${
                    order.side === 'yes' ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'
                  }`}
                >
                  {order.side.toUpperCase()}
                </span>
              </td>
              <td className="p-3 border-b border-line capitalize">{order.action}</td>
              <td className="p-3 border-b border-line capitalize">{order.type}</td>
              <td className="p-3 border-b border-line">
                {order.side === 'yes' ? formatPrice(order.yes_price) : formatPrice(order.no_price)}
              </td>
              <td className="p-3 border-b border-line">{order.initial_count}</td>
              <td className="p-3 border-b border-line">{order.fill_count}</td>
              <td className="p-3 border-b border-line">{order.remaining_count}</td>
              <td className="p-3 border-b border-line text-sm">{formatDate(order.created_time)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default async function OrdersPage() {
  const orders = await getExecutedOrders();

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Kalshi Orders</h1>
        <p className="text-muted">
          {orders.length} order{orders.length !== 1 ? 's' : ''}
        </p>
      </div>

      <OrdersTable orders={orders} />
    </div>
  );
}
