import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';

export default function OrderConfirmationPage() {
  const lastOrder = useCartStore((state) => state.lastOrder);

  if (!lastOrder) {
    return (
      <main className="page">
        <h1>No recent order</h1>
        <Link to="/menu">Go to Menu</Link>
      </main>
    );
  }

  return (
    <main className="page">
      <h1>Order Confirmed</h1>
      <p>Order Number: {lastOrder.order_number}</p>
      <p>Status: {lastOrder.status}</p>
      <p>Total: PHP {lastOrder.total}</p>
      <Link to="/menu">Back to Menu</Link>
    </main>
  );
}
