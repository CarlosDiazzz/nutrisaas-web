import { Navigate } from 'react-router-dom';

import { useSession } from '../features/auth/hooks/useSession';

import { rutaInicialDelRol } from './rutaInicial';

/** La raíz `/` lleva a cada quien a su pantalla inicial según su rol (sin sesión, `ProtectedRoute` manda al login). */
export default function RedireccionInicial() {
  const { usuario } = useSession();
  return <Navigate to={rutaInicialDelRol(usuario)} replace />;
}
