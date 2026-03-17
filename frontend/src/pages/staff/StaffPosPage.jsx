import { useEffect, useState } from 'react';
import { fetchMenu } from '../../api/menuApi';
import { createOrder } from '../../api/orderApi';

export default function StaffPosPage() {
  const [menu, setMenu] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [items, setItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [lastOrder, setLastOrder] = useState(null);

  useEffect(() => {
    fetchMenu().then(setMenu);
  }, []);

  const addItem = () => {
    const menuItem = menu.find((item) => String(item.id) === selectedId);
    if (!menuItem) return;
    setItems([...items, { ...menuItem, quantity: Number(quantity) }]);
  };

  const total = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

  const checkout = async () => {
    const payload = {
      order_channel: 'pos',
      items: items.map((item) => ({ menu_item_id: item.id, quantity: item.quantity })),
      payment: {
        method: paymentMethod,
        amount: total,
        status: 'paid',
      },
    };

    const order = await createOrder(payload);
    setLastOrder(order);
    setItems([]);
  };

  return (
    <main className="page">
      <h1>Cashier POS</h1>
      <div className="card row">
        <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
          <option value="">Select item</option>
          {menu.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        <button type="button" onClick={addItem}>Add</button>
      </div>
      <div className="card">
        {items.map((item, idx) => <p key={`${item.id}-${idx}`}>{item.name} x {item.quantity}</p>)}
        <p>Total: PHP {total.toFixed(2)}</p>
        <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
          <option value="cash">Cash</option>
          <option value="card">Card</option>
          <option value="e_wallet">E-Wallet</option>
        </select>
        <button type="button" onClick={checkout} disabled={!items.length}>Process Payment</button>
      </div>
      {lastOrder && <p>Created order {lastOrder.order_number} ({lastOrder.status})</p>}
    </main>
  );
}
