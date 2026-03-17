import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import './index.css';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MenuPage from './pages/MenuPage.jsx';
import CartPage from './pages/CartPage.jsx';
import OrderConfirmationPage from './pages/OrderConfirmationPage.jsx';
import KioskPage from './pages/KioskPage.jsx';
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx';
import AdminMenuPage from './pages/admin/AdminMenuPage.jsx';
import AdminStaffPage from './pages/admin/AdminStaffPage.jsx';
import AdminReportsPage from './pages/admin/AdminReportsPage.jsx';
import AdminGalleryPage from './pages/admin/AdminGalleryPage.jsx';
import StaffPosPage from './pages/staff/StaffPosPage.jsx';
import StaffQueuePage from './pages/staff/StaffQueuePage.jsx';
import AppNav from './components/AppNav.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import RoleRoute from './components/RoleRoute.jsx';
import { useAuthStore } from './store/authStore.js';
import { useEffect } from 'react';

function AppRoutes() {
  const initialize = useAuthStore((state) => state.initialize);
  const location = useLocation();
  const hideGlobalNav =
    location.pathname === '/' ||
    location.pathname === '/login' ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/staff');

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <>
      {!hideGlobalNav && <AppNav />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
        <Route path="/kiosk" element={<KioskPage />} />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <RoleRoute roles={['admin']}>
                <AdminDashboardPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/menu"
          element={
            <ProtectedRoute>
              <RoleRoute roles={['admin']}>
                <AdminMenuPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/staff"
          element={
            <ProtectedRoute>
              <RoleRoute roles={['admin']}>
                <AdminStaffPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute>
              <RoleRoute roles={['admin']}>
                <AdminReportsPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/gallery"
          element={
            <ProtectedRoute>
              <RoleRoute roles={['admin']}>
                <AdminGalleryPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/pos"
          element={
            <ProtectedRoute>
              <RoleRoute roles={['cashier', 'admin']}>
                <StaffPosPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/queue"
          element={
            <ProtectedRoute>
              <RoleRoute roles={['barista', 'admin', 'cashier']}>
                <StaffQueuePage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </StrictMode>,
);
