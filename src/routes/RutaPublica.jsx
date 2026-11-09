import { Navigate, Outlet } from 'react-router-dom';

import { useSession } from '../features/auth/hooks/useSession';

import { rutaInicialDelRol } from './rutaInicial';

/** Rutas sin sesión (login y registro): si ya hay sesión, envía al inicio de su rol. */
export default function RutaPublica() {
  const { estaAutenticado, estaCargando, usuario } = useSession();
  if (estaCargando) return null;
  return estaAutenticado ? <Navigate to={rutaInicialDelRol(usuario)} replace /> : <Outlet />;
}
