import { useNavigate } from 'react-router-dom';
import { createOrder } from '../api/orderApi';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';

export default function CartPage() {
  const navigate = useNavigate();
  const { items, total, removeItem, changeQuantity, clearCart, setLastOrder } = useCartStore();
  const user = useAuthStore((state) => state.user);

  const placeOrder = async () => {
    if (!items.length) return;

    const payload = {
      order_channel: user ? 'registered_customer' : 'guest_kiosk',
      items: items.map((item) => ({
        menu_item_id: item.id,
        quantity: item.quantity,
      })),
    };

    const order = await createOrder(payload);
    setLastOrder(order);
    clearCart();
    navigate('/order-confirmation');
  };

  return (
    <main className="page">
      <h1>Cart</h1>
      {!items.length && <p>Your cart is empty.</p>}
      {items.map((item) => (
        <div key={item.id} className="row card">
          <div>
            <h4>{item.name}</h4>
            <p>PHP {item.price}</p>
          </div>
          <div className="row">
            <input
              type="number"
              min="1"
              value={item.quantity}
              onChange={(e) => changeQuantity(item.id, Number(e.target.value))}
            />
            <button type="button" onClick={() => removeItem(item.id)}>Remove</button>
          </div>
        </div>
      ))}
      <h3>Total: PHP {total().toFixed(2)}</h3>
      <button type="button" disabled={!items.length} onClick={placeOrder}>Place Order</button>
    </main>
  );
}
