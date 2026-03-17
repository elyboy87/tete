import { useEffect, useState } from 'react';
import { fetchMenu } from '../api/menuApi';
import { createOrder } from '../api/orderApi';

export default function KioskPage() {
  const [menu, setMenu] = useState([]);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [items, setItems] = useState([]);
  const [lastOrder, setLastOrder] = useState(null);

  useEffect(() => {
    fetchMenu().then(setMenu);
  }, []);

  const addItem = (menuItem) => {
    const found = items.find((item) => item.id === menuItem.id);
    if (found) {
      setItems(items.map((item) => (item.id === menuItem.id ? { ...item, quantity: item.quantity + 1 } : item)));
      return;
    }
    setItems([...items, { ...menuItem, quantity: 1 }]);
  };

  const submitGuestOrder = async () => {
    const order = await createOrder({
      guest_name: guestName,
      guest_phone: guestPhone,
      order_channel: 'guest_kiosk',
      items: items.map((item) => ({ menu_item_id: item.id, quantity: item.quantity })),
    });

    setLastOrder(order);
    setItems([]);
  };

  return (
    <main className="page kiosk">
      <h1>Kiosk Ordering</h1>
      <div className="card form">
        <input placeholder="Name" value={guestName} onChange={(e) => setGuestName(e.target.value)} />
        <input placeholder="Phone" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} />
      </div>
      <div className="grid">
        {menu.map((item) => (
          <button type="button" className="card left" key={item.id} onClick={() => addItem(item)}>
            <strong>{item.name}</strong>
            <span>PHP {item.price}</span>
          </button>
        ))}
      </div>
      <div className="card">
        <h3>Current Order</h3>
        {items.map((item) => <p key={item.id}>{item.name} x {item.quantity}</p>)}
        <button type="button" disabled={!items.length || !guestName || !guestPhone} onClick={submitGuestOrder}>Submit Order</button>
      </div>
      {lastOrder && <p>Order submitted: {lastOrder.order_number}</p>}
    </main>
  );
}
