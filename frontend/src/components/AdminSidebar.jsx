import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const navItems = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: 'DB' },
  { label: 'Menu', path: '/admin/menu', icon: 'MN' },
  { label: 'Staff', path: '/admin/staff', icon: 'ST' },
  { label: 'Reports', path: '/admin/reports', icon: 'RP' },
  { label: 'Gallery', path: '/admin/gallery', icon: 'GL' },
  { label: 'Queue', path: '/staff/queue', icon: 'QU' },
  { label: 'POS', path: '/staff/pos', icon: 'PS' },
];

function getInitials(name) {
  if (!name) return 'VC';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export default function AdminSidebar({ currentPath }) {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [collapsed, setCollapsed] = useState(false);

  const roleLabel = useMemo(() => {
    const slug = user?.role?.slug || 'customer';
    return slug.replace('_', ' ').replace(/\b\w/g, (char) => char.toUpperCase());
  }, [user]);

  const handleLogout = useCallback(async () => {
    await logout();
    navigate('/login', { replace: true });
  }, [logout, navigate]);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((value) => !value);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;700&display=swap');
      `}</style>
      <aside
        style={{
          width: collapsed ? 92 : 278,
          minWidth: collapsed ? 92 : 278,
          background: '#13110e',
          borderRight: '1px solid #2a2420',
          color: '#e8dcc8',
          display: 'flex',
          flexDirection: 'column',
          padding: '20px 16px',
          transition: 'width 220ms ease, min-width 220ms ease',
          position: 'sticky',
          top: 0,
          height: '100vh',
          boxSizing: 'border-box',
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ overflow: 'hidden' }}>
            <div
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: collapsed ? 24 : 34,
                fontWeight: 700,
                letterSpacing: '0.04em',
                whiteSpace: 'nowrap',
              }}
            >
              {collapsed ? 'VC' : 'ValcoCafe'}
            </div>
            {!collapsed && (
              <div style={{ color: '#6b5d4a', fontSize: 12, marginTop: 2, letterSpacing: '0.18em', textTransform: 'uppercase' }}>
                Admin Console
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label="Toggle sidebar"
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              border: '1px solid #2a2420',
              background: '#0e0c0a',
              color: '#c9922a',
              cursor: 'pointer',
              fontSize: 18,
            }}
          >
            {collapsed ? '>' : '<'}
          </button>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 28 }}>
          {navItems.map((item) => {
            const active = currentPath === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: collapsed ? '14px 12px' : '14px 16px',
                  borderRadius: 16,
                  textDecoration: 'none',
                  color: active ? '#e8dcc8' : '#8d7f6d',
                  background: active ? 'rgba(201,146,42,0.12)' : 'transparent',
                  border: `1px solid ${active ? 'rgba(201,146,42,0.35)' : 'transparent'}`,
                  transition: 'all 160ms ease',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                }}
                title={collapsed ? item.label : undefined}
              >
                <span style={{ fontSize: 14, minWidth: 24, textAlign: 'center', fontWeight: 700 }}>{item.icon}</span>
                {!collapsed && <span style={{ fontSize: 14, fontWeight: 500 }}>{item.label}</span>}
                {active && (
                  <span
                    style={{
                      position: 'absolute',
                      right: -16,
                      top: 10,
                      bottom: 10,
                      width: 4,
                      borderRadius: 999,
                      background: '#c9922a',
                    }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', borderTop: '1px solid #2a2420', paddingTop: 18 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: collapsed ? '0 4px' : 0,
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #c9922a, #6b4b17)',
                color: '#0e0c0a',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 700,
                fontSize: 18,
                flexShrink: 0,
              }}
            >
              {getInitials(user?.name)}
            </div>
            {!collapsed && (
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#e8dcc8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.name || 'Valco User'}
                </div>
                <div style={{ fontSize: 12, color: '#6b5d4a', marginTop: 2 }}>
                  {roleLabel}
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              marginTop: 16,
              width: '100%',
              borderRadius: 14,
              border: '1px solid #2a2420',
              background: '#0e0c0a',
              color: '#f87171',
              padding: '12px 14px',
              cursor: 'pointer',
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            {collapsed ? '->' : 'Logout'}
          </button>
        </div>
      </aside>
    </>
  );
}
