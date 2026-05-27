import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function ProtectedRoute({ roles, children }) {
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);

  if (!user) return <Navigate to="/login" replace />;
  if (roles?.length && !roles.includes(profile?.role)) return <Navigate to="/" replace />;
  return children || <Outlet />;
}
