import { Navigate, Outlet } from 'react-router-dom';

import { useSession } from '../features/auth/hooks/useSession';

/** Rutas sin sesión (login y registro): si ya hay sesión, envía al inicio. */
export default function RutaPublica() {
  const { estaAutenticado, estaCargando } = useSession();
  if (estaCargando) return null;
  return estaAutenticado ? <Navigate to="/nutriologo" replace /> : <Outlet />;
}
