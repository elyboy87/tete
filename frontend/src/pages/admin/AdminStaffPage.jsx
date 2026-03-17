import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar.jsx';

const roleColors = {
  admin: { background: 'rgba(201,146,42,0.16)', color: '#c9922a', border: 'rgba(201,146,42,0.35)' },
  cashier: { background: 'rgba(96,165,250,0.16)', color: '#60a5fa', border: 'rgba(96,165,250,0.35)' },
  barista: { background: 'rgba(52,211,153,0.16)', color: '#34d399', border: 'rgba(52,211,153,0.35)' },
  customer: { background: 'rgba(129,140,248,0.16)', color: '#818cf8', border: 'rgba(129,140,248,0.35)' },
};

function formatDate(value) {
  if (!value) return 'N/A';
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function getMessage(requestError, fallback) {
  if (requestError.response?.status === 500) {
    return 'Something went wrong on the server. Please try again.';
  }

  return requestError.response?.data?.message || fallback;
}

export default function AdminStaffPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [panelOpen, setPanelOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role_slug: '',
    phone: '',
  });

  const getAuthConfig = useCallback(() => {
    const token = localStorage.getItem('valcocafe_token');

    if (!token) {
      navigate('/login', { replace: true });
      return null;
    }

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }, [navigate]);

  const loadUsers = useCallback(async () => {
    const config = getAuthConfig();

    if (!config) return;

    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/admin/users`, config);
      setUsers(response.data.users || []);
      setRoles(response.data.roles || []);
      setForm((current) => ({
        ...current,
        role_slug: current.role_slug || response.data.roles?.[0]?.slug || '',
      }));
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        localStorage.removeItem('valcocafe_token');
        localStorage.removeItem('valcocafe_user');
        navigate('/login', { replace: true });
        return;
      }

      setError(getMessage(requestError, 'Unable to load staff data.'));
    } finally {
      setLoading(false);
    }
  }, [getAuthConfig, navigate]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleFieldChange = useCallback((field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: '' }));
  }, []);

  const handleCreateUser = useCallback(async (event) => {
    event.preventDefault();
    const config = getAuthConfig();

    if (!config) return;

    setSaving(true);
    setError('');
    setNotice('');
    setFieldErrors({});

    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/admin/users`, form, config);
      setNotice('User created successfully.');
      setPanelOpen(false);
      setForm({
        name: '',
        email: '',
        password: '',
        role_slug: roles[0]?.slug || '',
        phone: '',
      });
      await loadUsers();
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        localStorage.removeItem('valcocafe_token');
        localStorage.removeItem('valcocafe_user');
        navigate('/login', { replace: true });
        return;
      }

      if (requestError.response?.status === 422) {
        setFieldErrors(
          Object.fromEntries(
            Object.entries(requestError.response.data.errors || {}).map(([key, messages]) => [
              key,
              Array.isArray(messages) ? messages[0] : messages,
            ]),
          ),
        );
      } else {
        setError(getMessage(requestError, 'Unable to create user.'));
      }
    } finally {
      setSaving(false);
    }
  }, [form, getAuthConfig, loadUsers, navigate, roles]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;700&display=swap');
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(28px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
      <div style={{ minHeight: '100vh', background: '#0e0c0a', color: '#e8dcc8', display: 'flex', fontFamily: "'DM Sans', sans-serif" }}>
        <AdminSidebar currentPath={location.pathname} />
        <main style={{ flex: 1, padding: 28, boxSizing: 'border-box' }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <div>
              <div style={{ color: '#6b5d4a', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.18em' }}>People Management</div>
              <h1 style={{ margin: '8px 0 0', fontFamily: "'Cormorant Garamond', serif", fontSize: 42 }}>Staff & Users</h1>
            </div>
            <button
              type="button"
              onClick={() => {
                setPanelOpen(true);
                setFieldErrors({});
                setNotice('');
              }}
              style={{
                border: '1px solid #2a2420',
                background: '#c9922a',
                color: '#0e0c0a',
                padding: '14px 18px',
                borderRadius: 16,
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              Add Staff
            </button>
          </header>

          {notice ? (
            <div style={{ marginBottom: 16, padding: '14px 16px', borderRadius: 16, border: '1px solid rgba(52,211,153,0.35)', background: 'rgba(13,35,24,0.75)', color: '#34d399' }}>
              {notice}
            </div>
          ) : null}

          {error ? (
            <div style={{ marginBottom: 16, padding: '14px 16px', borderRadius: 16, border: '1px solid rgba(248,113,113,0.35)', background: 'rgba(42,17,17,0.8)', color: '#f87171' }}>
              {error}
            </div>
          ) : null}

          <section style={{ background: '#13110e', border: '1px solid #2a2420', borderRadius: 24, padding: 24, animation: 'fadeIn 320ms ease' }}>
            {loading ? (
              <div style={{ minHeight: 280, display: 'grid', placeItems: 'center' }}>
                <div style={{ width: 42, height: 42, borderRadius: '50%', border: '3px solid #2a2420', borderTopColor: '#c9922a', animation: 'spin 0.9s linear infinite' }} />
              </div>
            ) : users.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 20px' }}>
                <div style={{ fontSize: 24, fontFamily: "'Cormorant Garamond', serif" }}>No users found</div>
                <div style={{ color: '#6b5d4a', marginTop: 8 }}>Create the first staff or customer account.</div>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ color: '#6b5d4a', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      <th style={{ textAlign: 'left', paddingBottom: 14 }}>Name</th>
                      <th style={{ textAlign: 'left', paddingBottom: 14 }}>Email</th>
                      <th style={{ textAlign: 'left', paddingBottom: 14 }}>Role</th>
                      <th style={{ textAlign: 'left', paddingBottom: 14 }}>Phone</th>
                      <th style={{ textAlign: 'left', paddingBottom: 14 }}>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => {
                      const role = user.role?.slug || 'customer';
                      const colors = roleColors[role] || roleColors.customer;

                      return (
                        <tr key={user.id} style={{ borderTop: '1px solid #2a2420' }}>
                          <td style={{ padding: '18px 0', fontWeight: 700 }}>{user.name}</td>
                          <td style={{ padding: '18px 0' }}>{user.email}</td>
                          <td style={{ padding: '18px 0' }}>
                            <span
                              style={{
                                display: 'inline-flex',
                                padding: '6px 10px',
                                borderRadius: 999,
                                border: `1px solid ${colors.border}`,
                                background: colors.background,
                                color: colors.color,
                                fontSize: 12,
                                fontWeight: 700,
                                textTransform: 'capitalize',
                              }}
                            >
                              {role}
                            </span>
                          </td>
                          <td style={{ padding: '18px 0' }}>{user.phone || 'N/A'}</td>
                          <td style={{ padding: '18px 0' }}>{formatDate(user.created_at)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {panelOpen ? (
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(6,5,4,0.72)', display: 'flex', justifyContent: 'flex-end', zIndex: 40 }}>
              <div style={{ width: 'min(420px, 100%)', height: '100%', background: '#13110e', borderLeft: '1px solid #2a2420', padding: 24, boxSizing: 'border-box', animation: 'slideIn 220ms ease' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div>
                    <div style={{ color: '#6b5d4a', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.18em' }}>New Account</div>
                    <h2 style={{ margin: '8px 0 0', fontFamily: "'Cormorant Garamond', serif", fontSize: 34 }}>Add User</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPanelOpen(false)}
                    style={{ border: '1px solid #2a2420', background: '#0e0c0a', color: '#e8dcc8', width: 40, height: 40, borderRadius: 12, cursor: 'pointer' }}
                  >
                    ×
                  </button>
                </div>
                <form onSubmit={handleCreateUser} style={{ display: 'grid', gap: 16, marginTop: 28 }}>
                  {[
                    { label: 'Name', field: 'name', type: 'text' },
                    { label: 'Email', field: 'email', type: 'email' },
                    { label: 'Password', field: 'password', type: 'password' },
                    { label: 'Phone (Optional)', field: 'phone', type: 'text' },
                  ].map((input) => (
                    <label key={input.field} style={{ display: 'grid', gap: 8 }}>
                      <span style={{ fontSize: 13 }}>{input.label}</span>
                      <input
                        type={input.type}
                        value={form[input.field]}
                        onChange={(event) => handleFieldChange(input.field, event.target.value)}
                        style={{ borderRadius: 14, border: '1px solid #2a2420', background: '#0e0c0a', color: '#e8dcc8', padding: '14px 16px', outline: 'none' }}
                      />
                      {fieldErrors[input.field] ? <span style={{ color: '#f87171', fontSize: 12 }}>{fieldErrors[input.field]}</span> : null}
                    </label>
                  ))}

                  <label style={{ display: 'grid', gap: 8 }}>
                    <span style={{ fontSize: 13 }}>Role</span>
                    <select
                      value={form.role_slug}
                      onChange={(event) => handleFieldChange('role_slug', event.target.value)}
                      style={{ borderRadius: 14, border: '1px solid #2a2420', background: '#0e0c0a', color: '#e8dcc8', padding: '14px 16px', outline: 'none' }}
                    >
                      {roles.map((role) => (
                        <option value={role.slug} key={role.id}>
                          {role.name}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.role_slug ? <span style={{ color: '#f87171', fontSize: 12 }}>{fieldErrors.role_slug}</span> : null}
                  </label>

                  <button
                    type="submit"
                    disabled={saving}
                    style={{
                      marginTop: 8,
                      border: '1px solid #2a2420',
                      background: '#c9922a',
                      color: '#0e0c0a',
                      padding: '14px 18px',
                      borderRadius: 16,
                      cursor: saving ? 'wait' : 'pointer',
                      fontWeight: 700,
                    }}
                  >
                    {saving ? 'Saving...' : 'Create User'}
                  </button>
                </form>
              </div>
            </div>
          ) : null}
        </main>
      </div>
    </>
  );
}
