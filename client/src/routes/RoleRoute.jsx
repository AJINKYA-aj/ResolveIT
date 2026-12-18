import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// UI-level guard only; the API enforces authorization independently.
export default function RoleRoute({ role }) {
  const { user } = useAuth();
  if (user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/app'} replace />;
  return <Outlet />;
}
