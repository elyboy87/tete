import { Link, NavLink } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function AppNav() {
  const { user, token, logout } = useAuthStore((state) => ({
    user: state.user,
    token: state.token,
    logout: state.logout,
  }));

  return (
    <header className="topbar">
      <Link to="/menu" className="brand">ValcoCafe</Link>
      <nav className="navlinks">
        <NavLink to="/menu">Menu</NavLink>
        <NavLink to="/cart">Cart</NavLink>
        <NavLink to="/kiosk">Kiosk</NavLink>
        {user?.role?.slug === 'admin' && <NavLink to="/admin/dashboard">Admin</NavLink>}
        {user?.role?.slug === 'cashier' && <NavLink to="/staff/pos">POS</NavLink>}
        {user?.role?.slug === 'barista' && <NavLink to="/staff/queue">Queue</NavLink>}
      </nav>
      <div className="topbar-right">
        {token ? (
          <>
            <span className="muted">{user?.name}</span>
            <button type="button" onClick={logout}>Logout</button>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </div>
    </header>
  );
}
