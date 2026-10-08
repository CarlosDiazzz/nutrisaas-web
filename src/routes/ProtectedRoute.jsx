import { Navigate, Outlet } from 'react-router-dom';

import { useSession } from '../features/auth/hooks/useSession';

// TODO HU-06: restringir también por rol (nutriólogo / administrador).
export default function ProtectedRoute() {
  const { estaAutenticado } = useSession();
  return estaAutenticado ? <Outlet /> : <Navigate to="/login" replace />;
}
