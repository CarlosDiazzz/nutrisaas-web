import { Navigate, Outlet } from 'react-router-dom';

import { useSession } from '../features/auth/hooks/useSession';
import Spinner from '../shared/components/ui/Spinner';

// La ruta solo exige sesión; el rol lo revisa `RutaPorRol` y, sobre todo, el backend en cada endpoint.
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
