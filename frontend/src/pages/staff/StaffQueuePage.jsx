import { useEffect, useState } from 'react';
import { fetchStaffQueue, updateOrderStatus } from '../../api/orderApi';

const NEXT_STATUS = {
  paid: 'preparing',
  preparing: 'ready',
  ready: 'completed',
};

export default function StaffQueuePage() {
  const [queue, setQueue] = useState([]);

  const load = () => fetchStaffQueue().then(setQueue);

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  const advance = async (order) => {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    await updateOrderStatus(order.id, next);
    load();
  };

  return (
    <main className="page">
      <h1>Barista Queue</h1>
      <div className="grid">
        {queue.map((order) => (
          <article className="card" key={order.id}>
            <h3>{order.order_number}</h3>
            <p>Status: {order.status}</p>
            <ul>
              {order.items.map((item) => (
                <li key={item.id}>{item.menu_item?.name} x {item.quantity}</li>
              ))}
            </ul>
            <button type="button" onClick={() => advance(order)}>Advance</button>
          </article>
        ))}
      </div>
    </main>
  );
}
