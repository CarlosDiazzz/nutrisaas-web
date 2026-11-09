import { Outlet, useNavigate } from 'react-router-dom';

import { useLogout } from '../features/auth/hooks/useLogout';
import { useSession } from '../features/auth/hooks/useSession';
import BannerSuscripcion from '../shared/suscripcion/BannerSuscripcion';
import ModalSuscripcionVencida from '../shared/suscripcion/ModalSuscripcionVencida';

import BarraSuperior from './BarraSuperior';
import MenuLateral from './MenuLateral';

/**
 * Menú lateral + barra superior + contenido.
 * @param {object} props
 * @param {{nombre: string, consultorio: string}} [props.usuarioDemo] Solo para `/dev`; sustituye al de la sesión.
 * @param {string} [props.rutaActiva] Solo para `/dev`; fuerza la opción activa del menú.
 */
export default function NutriologoLayout({ usuarioDemo, rutaActiva }) {
  const { usuario } = useSession();
  const cerrarSesion = useLogout();
  const navigate = useNavigate();

  const manejarCierreDeSesion = async () => {
    await cerrarSesion();
    navigate('/login');
  };

  const usuarioMenu =
    usuarioDemo ??
    (usuario
      ? { nombre: usuario.nombreCompleto, consultorio: usuario.consultorio.nombre }
      : undefined);

  return (
    <div className="flex h-screen">
      <MenuLateral
        usuario={usuarioMenu}
        rutaActiva={rutaActiva}
        onCerrarSesion={manejarCierreDeSesion}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <BarraSuperior />
        {!usuarioDemo && <BannerSuscripcion />}
        <main className="flex-1 overflow-y-auto px-[26px] py-6">
          <Outlet />
        </main>
      </div>
      <ModalSuscripcionVencida />
    </div>
  );
}
