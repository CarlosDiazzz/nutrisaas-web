import { Navigate, Outlet } from 'react-router-dom';

import { useSession } from '../features/auth/hooks/useSession';
import PaginaNoEncontrada from '../shared/components/PaginaNoEncontrada';

import { RUTA_ADMIN, rutaInicialDelRol } from './rutaInicial';

/**
 * Deja pasar solo a los roles indicados (va dentro de `ProtectedRoute`, que ya exige sesión).
 * A quien no corresponde: un administrador que entra a las pantallas del consultorio vuelve a su panel, y cualquier
 * otro rol ve un 404 (no un error). El backend valida el rol en cada endpoint; esto solo evita pantallas que no sirven.
 * @param {object} props
 * @param {string[]} props.roles Roles permitidos (`NUTRIOLOGO`, `ADMIN`).
 */
export default function RutaPorRol({ roles }) {
  const { usuario } = useSession();
  if (roles.includes(usuario?.rol)) return <Outlet />;
  if (usuario?.rol === 'ADMIN') return <Navigate to={RUTA_ADMIN} replace />;
  return <PaginaNoEncontrada volverA={rutaInicialDelRol(usuario)} />;
}
