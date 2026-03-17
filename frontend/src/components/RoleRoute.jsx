import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function RoleRoute({ roles, children }) {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const userRole = user.role?.slug;

  if (!roles.includes(userRole)) {
    return <Navigate to="/menu" replace />;
  }

  return children;
}
