import { Outlet, useNavigate } from 'react-router-dom';

import { useSession } from '../features/auth/hooks/useSession';

import BarraSuperior from './BarraSuperior';
import MenuLateral from './MenuLateral';

/**
 * Menú lateral + barra superior + contenido.
 * @param {object} props
 * @param {{nombre: string, consultorio: string}} [props.usuarioDemo] Solo para `/dev`; sustituye al de la sesión.
 * @param {string} [props.rutaActiva] Solo para `/dev`; fuerza la opción activa del menú.
 */
export default function NutriologoLayout({ usuarioDemo, rutaActiva }) {
  const { cerrarSesion } = useSession();
  const navigate = useNavigate();

  const manejarCierreDeSesion = () => {
    cerrarSesion();
    navigate('/login');
  };

  return (
    <div className="flex h-screen">
      <MenuLateral
        usuario={usuarioDemo}
        rutaActiva={rutaActiva}
        onCerrarSesion={manejarCierreDeSesion}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <BarraSuperior />
        <main className="flex-1 overflow-y-auto px-[26px] py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
