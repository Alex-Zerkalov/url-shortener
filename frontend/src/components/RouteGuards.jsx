import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../store/auth.js';

export function PrivateRoute() {
  const { user, exitPath } = useAuth();
  return user ? <Outlet /> : <Navigate to={exitPath} replace />;
}

export function GuestRoute() {
  const user = useAuth((state) => state.user);
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}
