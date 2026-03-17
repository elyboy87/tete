import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar.jsx';

const channelMap = {
  pos: 'POS',
  registered_customer: 'Online',
  guest_kiosk: 'Kiosk',
};

const channelColors = {
  POS: { background: 'rgba(201,146,42,0.16)', color: '#c9922a', border: 'rgba(201,146,42,0.35)' },
  Online: { background: 'rgba(96,165,250,0.16)', color: '#60a5fa', border: 'rgba(96,165,250,0.35)' },
  Kiosk: { background: 'rgba(129,140,248,0.16)', color: '#818cf8', border: 'rgba(129,140,248,0.35)' },
};

const statusStyles = {
  pending: { background: '#2a2010', color: '#f0b429', border: '#8a6a10' },
  paid: { background: '#0d2318', color: '#34d399', border: '#065f46' },
  preparing: { background: '#1a1a2e', color: '#818cf8', border: '#3730a3' },
  ready: { background: '#1a2535', color: '#60a5fa', border: '#1e40af' },
  completed: { background: '#1a1a1a', color: '#9ca3af', border: '#374151' },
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

function getStockPercent(item) {
  const threshold = Number(item.low_stock_threshold || 0);
  const quantity = Number(item.quantity || 0);
  if (threshold <= 0) return 100;
  return Math.min((quantity / threshold) * 100, 100);
}

export default function AdminDashboardPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [clock, setClock] = useState(new Date());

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
        setError('Something went wrong while loading the dashboard. Please try again.');
      } else {
        setError(requestError.response?.data?.message || 'Unable to load dashboard data.');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClock(new Date());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const totalUsers = Number(report?.users?.staff || 0) + Number(report?.users?.customers || 0);
  const recentOrders = report?.recent_orders || [];
  const lowStockItems = report?.low_stock_items || [];
  const stats = [
    { label: 'Total Revenue', value: formatCurrency(report?.sales?.monthly), accent: '#c9922a', note: 'This month' },
    { label: 'Total Orders', value: Number(report?.orders?.total || 0).toLocaleString('en-PH'), accent: '#60a5fa', note: 'Across all channels' },
    { label: 'Total Users', value: totalUsers.toLocaleString('en-PH'), accent: '#818cf8', note: 'Staff and customers' },
    { label: 'Low Stock Count', value: lowStockItems.length.toLocaleString('en-PH'), accent: '#f87171', note: 'Needs attention' },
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
      <div
        style={{
          minHeight: '100vh',
          background: '#0e0c0a',
          color: '#e8dcc8',
          display: 'flex',
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        <AdminSidebar currentPath={location.pathname} />
        <main style={{ flex: 1, padding: 28, boxSizing: 'border-box' }}>
          <header
            style={{
              border: '1px solid #2a2420',
              background: '#13110e',
              borderRadius: 24,
              padding: '20px 24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 20,
            }}
          >
            <div>
              <div style={{ color: '#6b5d4a', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.18em' }}>
                Admin Workspace
              </div>
              <h1
                style={{
                  margin: '8px 0 0',
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: 42,
                  fontWeight: 700,
                }}
              >
                Dashboard
              </h1>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#c9922a' }}>
                {clock.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </div>
              <div style={{ color: '#6b5d4a', fontSize: 14 }}>
                {formatDate(clock)}
              </div>
            </div>
          </header>

          {loading ? (
            <div
              style={{
                minHeight: 320,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    border: '3px solid #2a2420',
                    borderTopColor: '#c9922a',
                    animation: 'spin 0.9s linear infinite',
                    margin: '0 auto 16px',
                  }}
                />
                <div style={{ color: '#6b5d4a' }}>Loading dashboard data...</div>
              </div>
            </div>
          ) : error ? (
            <div
              style={{
                marginTop: 24,
                background: '#13110e',
                border: '1px solid rgba(248,113,113,0.4)',
                borderRadius: 24,
                padding: 28,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Dashboard unavailable</div>
              <div style={{ color: '#6b5d4a', marginBottom: 18 }}>{error}</div>
              <button
                type="button"
                onClick={loadReport}
                style={{
                  border: '1px solid #2a2420',
                  background: '#c9922a',
                  color: '#0e0c0a',
                  padding: '12px 18px',
                  borderRadius: 14,
                  cursor: 'pointer',
                  fontWeight: 700,
                }}
              >
                Retry
              </button>
            </div>
          ) : (
            <div style={{ marginTop: 24, display: 'grid', gap: 24 }}>
              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18 }}>
                {stats.map((stat, index) => (
                  <article
                    key={stat.label}
                    style={{
                      background: '#13110e',
                      border: '1px solid #2a2420',
                      borderRadius: 22,
                      padding: 22,
                      animation: `fadeIn 360ms ease ${index * 90}ms both`,
                    }}
                  >
                    <div style={{ color: '#6b5d4a', fontSize: 13, marginBottom: 12 }}>{stat.label}</div>
                    <div style={{ fontSize: 28, fontWeight: 700, color: stat.accent }}>{stat.value}</div>
                    <div style={{ color: '#6b5d4a', marginTop: 8, fontSize: 13 }}>{stat.note}</div>
                  </article>
                ))}
              </section>

              <section style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 24 }}>
                <article style={{ background: '#13110e', border: '1px solid #2a2420', borderRadius: 24, padding: 24, overflow: 'hidden' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: 26, fontFamily: "'Cormorant Garamond', serif" }}>Recent Orders</h2>
                      <div style={{ color: '#6b5d4a', fontSize: 13, marginTop: 4 }}>Latest orders flowing through ValcoCafe</div>
                    </div>
                    <Link to="/admin/reports" style={{ color: '#c9922a', textDecoration: 'none', fontWeight: 700 }}>View all</Link>
                  </div>
                  {recentOrders.length === 0 ? (
                    <div style={{ color: '#6b5d4a', padding: '24px 0' }}>No recent orders found.</div>
                  ) : (
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ color: '#6b5d4a', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                            <th style={{ textAlign: 'left', padding: '0 0 14px' }}>Order</th>
                            <th style={{ textAlign: 'left', padding: '0 0 14px' }}>Customer</th>
                            <th style={{ textAlign: 'left', padding: '0 0 14px' }}>Channel</th>
                            <th style={{ textAlign: 'left', padding: '0 0 14px' }}>Amount</th>
                            <th style={{ textAlign: 'left', padding: '0 0 14px' }}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentOrders.map((order) => {
                            const channel = channelMap[order.order_channel] || order.order_channel;
                            const channelStyle = channelColors[channel] || channelColors.Online;
                            const statusStyle = statusStyles[order.status] || statusStyles.pending;

                            return (
                              <tr key={order.id} style={{ borderTop: '1px solid #2a2420' }}>
                                <td style={{ padding: '16px 0', fontWeight: 700 }}>#{String(order.id).padStart(4, '0')}</td>
                                <td style={{ padding: '16px 0' }}>{getCustomerName(order)}</td>
                                <td style={{ padding: '16px 0' }}>
                                  <span
                                    style={{
                                      display: 'inline-flex',
                                      padding: '6px 10px',
                                      borderRadius: 999,
                                      border: `1px solid ${channelStyle.border}`,
                                      background: channelStyle.background,
                                      color: channelStyle.color,
                                      fontSize: 12,
                                      fontWeight: 700,
                                    }}
                                  >
                                    {channel}
                                  </span>
                                </td>
                                <td style={{ padding: '16px 0', fontWeight: 700 }}>{formatCurrency(order.total)}</td>
                                <td style={{ padding: '16px 0' }}>
                                  <span
                                    style={{
                                      display: 'inline-flex',
                                      padding: '6px 10px',
                                      borderRadius: 999,
                                      border: `1px solid ${statusStyle.border}`,
                                      background: statusStyle.background,
                                      color: statusStyle.color,
                                      textTransform: 'capitalize',
                                      fontSize: 12,
                                      fontWeight: 700,
                                    }}
                                  >
                                    {order.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </article>

                <div style={{ display: 'grid', gap: 24 }}>
                  <article style={{ background: '#13110e', border: '1px solid #2a2420', borderRadius: 24, padding: 24 }}>
                    <h2 style={{ margin: 0, fontSize: 26, fontFamily: "'Cormorant Garamond', serif" }}>Low Stock</h2>
                    <div style={{ color: '#6b5d4a', fontSize: 13, marginTop: 6 }}>Inventory items at or below threshold</div>
                    <div style={{ display: 'grid', gap: 16, marginTop: 20 }}>
                      {lowStockItems.length === 0 ? (
                        <div style={{ color: '#6b5d4a' }}>No low stock items right now.</div>
                      ) : (
                        lowStockItems.map((item) => (
                          <div key={item.id}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
                              <div style={{ fontWeight: 700 }}>{item.item_name}</div>
                              <div style={{ color: '#f87171', fontSize: 13 }}>
                                {Number(item.quantity).toLocaleString('en-PH')} / {Number(item.low_stock_threshold).toLocaleString('en-PH')} {item.unit}
                              </div>
                            </div>
                            <div style={{ height: 10, background: '#0e0c0a', borderRadius: 999, overflow: 'hidden', border: '1px solid #2a2420' }}>
                              <div
                                style={{
                                  width: `${getStockPercent(item)}%`,
                                  height: '100%',
                                  background: 'linear-gradient(90deg, #f87171, #c9922a)',
                                }}
                              />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </article>

                  <article style={{ background: '#13110e', border: '1px solid #2a2420', borderRadius: 24, padding: 24 }}>
                    <h2 style={{ margin: 0, fontSize: 26, fontFamily: "'Cormorant Garamond', serif" }}>Quick Actions</h2>
                    <div style={{ color: '#6b5d4a', fontSize: 13, marginTop: 6 }}>Jump directly into common admin tasks</div>
                    <div style={{ display: 'grid', gap: 12, marginTop: 20 }}>
                      {[
                        { label: 'Add Menu Item', to: '/admin/menu' },
                        { label: 'Add Staff', to: '/admin/staff' },
                        { label: 'View Reports', to: '/admin/reports' },
                        { label: 'Open POS', to: '/staff/pos' },
                      ].map((action) => (
                        <Link
                          key={action.label}
                          to={action.to}
                          style={{
                            textDecoration: 'none',
                            border: '1px solid #2a2420',
                            borderRadius: 16,
                            padding: '14px 16px',
                            color: '#e8dcc8',
                            background: '#0e0c0a',
                            fontWeight: 700,
                          }}
                        >
                          {action.label}
                        </Link>
                      ))}
                    </div>
                  </article>
                </div>
              </section>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
