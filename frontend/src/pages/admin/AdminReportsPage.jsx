import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar.jsx';

const statusStyles = {
  pending: { background: '#2a2010', color: '#f0b429', border: '#8a6a10' },
  paid: { background: '#0d2318', color: '#34d399', border: '#065f46' },
  preparing: { background: '#1a1a2e', color: '#818cf8', border: '#3730a3' },
  ready: { background: '#1a2535', color: '#60a5fa', border: '#1e40af' },
  completed: { background: '#1a1a1a', color: '#9ca3af', border: '#374151' },
};

const channelMap = {
  pos: 'POS',
  registered_customer: 'Online',
  guest_kiosk: 'Kiosk',
};

function formatCurrency(value) {
  return `₱${Number(value || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value) {
  if (!value) return 'N/A';
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function getCustomerName(order) {
  return order?.user?.name || order?.guest_name || 'Walk-in Guest';
}

function getInventoryStatus(item) {
  const quantity = Number(item.quantity || 0);
  const threshold = Number(item.low_stock_threshold || 0);

  if (quantity <= threshold * 0.5) {
    return { label: 'Critical', color: '#f87171', background: 'rgba(42,17,17,0.85)', border: 'rgba(248,113,113,0.35)' };
  }

  if (quantity <= threshold) {
    return { label: 'Warning', color: '#c9922a', background: 'rgba(42,32,16,0.85)', border: 'rgba(201,146,42,0.35)' };
  }

  return { label: 'OK', color: '#34d399', background: 'rgba(13,35,24,0.75)', border: 'rgba(52,211,153,0.35)' };
}

export default function AdminReportsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReport = useCallback(async () => {
    const token = localStorage.getItem('valcocafe_token');

    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/admin/reports`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setReport(response.data);
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        localStorage.removeItem('valcocafe_token');
        localStorage.removeItem('valcocafe_user');
        navigate('/login', { replace: true });
        return;
      }

      if (requestError.response?.status === 500) {
        setError('Something went wrong while loading reports. Please try again.');
      } else {
        setError(requestError.response?.data?.message || 'Unable to load reports.');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const totalUsers = Number(report?.users?.staff || 0) + Number(report?.users?.customers || 0);
  const recentOrders = report?.recent_orders || [];
  const lowStockItems = report?.low_stock_items || [];
  const summaryCards = [
    { label: 'Total Sales', value: formatCurrency(report?.sales?.monthly), accent: '#c9922a' },
    { label: 'Total Orders', value: Number(report?.orders?.total || 0).toLocaleString('en-PH'), accent: '#60a5fa' },
    { label: 'Total Users', value: totalUsers.toLocaleString('en-PH'), accent: '#818cf8' },
    { label: 'Low Stock Count', value: lowStockItems.length.toLocaleString('en-PH'), accent: '#f87171' },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;700&display=swap');
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
      <div style={{ minHeight: '100vh', background: '#0e0c0a', color: '#e8dcc8', display: 'flex', fontFamily: "'DM Sans', sans-serif" }}>
        <AdminSidebar currentPath={location.pathname} />
        <main style={{ flex: 1, padding: 28, boxSizing: 'border-box' }}>
          <header style={{ marginBottom: 24 }}>
            <div style={{ color: '#6b5d4a', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.18em' }}>Reporting</div>
            <h1 style={{ margin: '8px 0 0', fontFamily: "'Cormorant Garamond', serif", fontSize: 42 }}>Business Reports</h1>
          </header>

          {loading ? (
            <div style={{ minHeight: 320, display: 'grid', placeItems: 'center' }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', border: '3px solid #2a2420', borderTopColor: '#c9922a', animation: 'spin 0.9s linear infinite' }} />
            </div>
          ) : error ? (
            <div style={{ background: '#13110e', border: '1px solid rgba(248,113,113,0.4)', borderRadius: 24, padding: 28, textAlign: 'center' }}>
              <div style={{ fontSize: 20, fontWeight: 700 }}>Reports unavailable</div>
              <div style={{ color: '#6b5d4a', margin: '8px 0 18px' }}>{error}</div>
              <button
                type="button"
                onClick={loadReport}
                style={{ border: '1px solid #2a2420', background: '#c9922a', color: '#0e0c0a', padding: '12px 18px', borderRadius: 14, cursor: 'pointer', fontWeight: 700 }}
              >
                Retry
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 24 }}>
              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18 }}>
                {summaryCards.map((card, index) => (
                  <article key={card.label} style={{ background: '#13110e', border: '1px solid #2a2420', borderRadius: 22, padding: 22, animation: `fadeIn 360ms ease ${index * 80}ms both` }}>
                    <div style={{ color: '#6b5d4a', fontSize: 13 }}>{card.label}</div>
                    <div style={{ fontSize: 28, fontWeight: 700, color: card.accent, marginTop: 12 }}>{card.value}</div>
                  </article>
                ))}
              </section>

              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
                <article style={{ background: '#13110e', border: '1px solid #2a2420', borderRadius: 24, padding: 24 }}>
                  <h2 style={{ margin: 0, fontSize: 26, fontFamily: "'Cormorant Garamond', serif" }}>Sales Breakdown</h2>
                  <div style={{ display: 'grid', gap: 14, marginTop: 18 }}>
                    {[
                      { label: 'Daily Sales', value: report?.sales?.daily, color: '#34d399' },
                      { label: 'Weekly Sales', value: report?.sales?.weekly, color: '#60a5fa' },
                      { label: 'Monthly Sales', value: report?.sales?.monthly, color: '#c9922a' },
                    ].map((item) => (
                      <div key={item.label} style={{ background: '#0e0c0a', border: '1px solid #2a2420', borderRadius: 18, padding: 16 }}>
                        <div style={{ color: '#6b5d4a', fontSize: 13 }}>{item.label}</div>
                        <div style={{ color: item.color, fontSize: 24, fontWeight: 700, marginTop: 8 }}>{formatCurrency(item.value)}</div>
                      </div>
                    ))}
                  </div>
                </article>

                <article style={{ background: '#13110e', border: '1px solid #2a2420', borderRadius: 24, padding: 24 }}>
                  <h2 style={{ margin: 0, fontSize: 26, fontFamily: "'Cormorant Garamond', serif" }}>Operational Snapshot</h2>
                  <div style={{ display: 'grid', gap: 14, marginTop: 18 }}>
                    {[
                      { label: 'Pending Orders', value: report?.orders?.pending, color: '#f0b429' },
                      { label: 'In Queue', value: report?.orders?.in_queue, color: '#818cf8' },
                      { label: 'Completed Orders', value: report?.orders?.completed, color: '#34d399' },
                      { label: 'Staff Count', value: report?.users?.staff, color: '#60a5fa' },
                    ].map((item) => (
                      <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0e0c0a', border: '1px solid #2a2420', borderRadius: 18, padding: 16 }}>
                        <span style={{ color: '#6b5d4a' }}>{item.label}</span>
                        <strong style={{ color: item.color, fontSize: 18 }}>{Number(item.value || 0).toLocaleString('en-PH')}</strong>
                      </div>
                    ))}
                  </div>
                </article>
              </section>

              <section style={{ background: '#13110e', border: '1px solid #2a2420', borderRadius: 24, padding: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: 26, fontFamily: "'Cormorant Garamond', serif" }}>Recent Orders</h2>
                    <div style={{ color: '#6b5d4a', fontSize: 13, marginTop: 4 }}>Latest orders including payment detail</div>
                  </div>
                </div>
                {recentOrders.length === 0 ? (
                  <div style={{ color: '#6b5d4a' }}>No orders available for reporting.</div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ color: '#6b5d4a', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                          <th style={{ textAlign: 'left', paddingBottom: 14 }}>ID</th>
                          <th style={{ textAlign: 'left', paddingBottom: 14 }}>Customer</th>
                          <th style={{ textAlign: 'left', paddingBottom: 14 }}>Channel</th>
                          <th style={{ textAlign: 'left', paddingBottom: 14 }}>Payment</th>
                          <th style={{ textAlign: 'left', paddingBottom: 14 }}>Amount</th>
                          <th style={{ textAlign: 'left', paddingBottom: 14 }}>Status</th>
                          <th style={{ textAlign: 'left', paddingBottom: 14 }}>Created</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOrders.map((order) => {
                          const statusStyle = statusStyles[order.status] || statusStyles.pending;
                          const paymentMethod = order.payments?.[0]?.method ? order.payments[0].method.replace('_', ' ') : 'N/A';

                          return (
                            <tr key={order.id} style={{ borderTop: '1px solid #2a2420' }}>
                              <td style={{ padding: '16px 0', fontWeight: 700 }}>#{String(order.id).padStart(4, '0')}</td>
                              <td style={{ padding: '16px 0' }}>{getCustomerName(order)}</td>
                              <td style={{ padding: '16px 0' }}>{channelMap[order.order_channel] || order.order_channel}</td>
                              <td style={{ padding: '16px 0', textTransform: 'capitalize' }}>{paymentMethod}</td>
                              <td style={{ padding: '16px 0', fontWeight: 700 }}>{formatCurrency(order.total)}</td>
                              <td style={{ padding: '16px 0' }}>
                                <span style={{ display: 'inline-flex', padding: '6px 10px', borderRadius: 999, border: `1px solid ${statusStyle.border}`, background: statusStyle.background, color: statusStyle.color, textTransform: 'capitalize', fontSize: 12, fontWeight: 700 }}>
                                  {order.status}
                                </span>
                              </td>
                              <td style={{ padding: '16px 0' }}>{formatDate(order.created_at)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section style={{ background: '#13110e', border: '1px solid #2a2420', borderRadius: 24, padding: 24 }}>
                <h2 style={{ margin: 0, fontSize: 26, fontFamily: "'Cormorant Garamond', serif" }}>Low Stock Inventory</h2>
                <div style={{ color: '#6b5d4a', fontSize: 13, marginTop: 4, marginBottom: 18 }}>Current ingredient risk by threshold</div>
                {lowStockItems.length === 0 ? (
                  <div style={{ color: '#6b5d4a' }}>No low stock inventory items found.</div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ color: '#6b5d4a', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                          <th style={{ textAlign: 'left', paddingBottom: 14 }}>Ingredient</th>
                          <th style={{ textAlign: 'left', paddingBottom: 14 }}>Quantity</th>
                          <th style={{ textAlign: 'left', paddingBottom: 14 }}>Threshold</th>
                          <th style={{ textAlign: 'left', paddingBottom: 14 }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lowStockItems.map((item) => {
                          const inventoryStatus = getInventoryStatus(item);

                          return (
                            <tr key={item.id} style={{ borderTop: '1px solid #2a2420' }}>
                              <td style={{ padding: '16px 0', fontWeight: 700 }}>{item.item_name}</td>
                              <td style={{ padding: '16px 0' }}>{Number(item.quantity).toLocaleString('en-PH')} {item.unit}</td>
                              <td style={{ padding: '16px 0' }}>{Number(item.low_stock_threshold).toLocaleString('en-PH')} {item.unit}</td>
                              <td style={{ padding: '16px 0' }}>
                                <span style={{ display: 'inline-flex', padding: '6px 10px', borderRadius: 999, border: `1px solid ${inventoryStatus.border}`, background: inventoryStatus.background, color: inventoryStatus.color, fontSize: 12, fontWeight: 700 }}>
                                  {inventoryStatus.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
