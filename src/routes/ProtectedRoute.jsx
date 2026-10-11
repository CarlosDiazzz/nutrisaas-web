import { Navigate, Outlet } from 'react-router-dom';

import { useSession } from '../features/auth/hooks/useSession';
import Spinner from '../shared/components/ui/Spinner';

// TODO: restringir también por rol (nutriólogo / administrador) cuando exista el panel de administración.
/** Exige sesión. Mientras se intenta recuperar la sesión al recargar, muestra un indicador de carga. */
export default function ProtectedRoute() {
  const { estaAutenticado, estaCargando } = useSession();
  if (estaCargando) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Spinner etiqueta="Recuperando tu sesión…" />
      </div>
    );
  }
  return estaAutenticado ? <Outlet /> : <Navigate to="/login" replace />;
}
