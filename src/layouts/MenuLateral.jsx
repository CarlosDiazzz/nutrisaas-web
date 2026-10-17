import { LogOut } from 'lucide-react';
import { NavLink } from 'react-router-dom';

import Avatar from '../shared/components/ui/Avatar';

import { OPCIONES_MENU_NUTRIOLOGO } from './menuNutriologo';

const clasesOpcion = (activa) =>
  `mb-0.5 flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[14px] ${activa ? 'bg-primario font-semibold text-white' : 'text-lateral-texto hover:bg-white/5'}`;

/**
 * Menú lateral de 236 px.
 * @param {object} props
 * @param {{nombre: string, consultorio: string}} [props.usuario] Datos para el bloque del usuario.
 * @param {string} [props.rutaActiva] Fuerza una opción activa (solo la usa la página de desarrollo).
 * @param {() => void} props.onCerrarSesion
 */
export default function MenuLateral({ usuario, rutaActiva, onCerrarSesion }) {
  return (
    <aside className="flex w-[236px] shrink-0 flex-col bg-lateral px-3.5 py-[18px] text-lateral-texto">
      <div className="mb-[22px] flex items-center gap-2.5 text-[18px] font-bold text-white">
        <div className="grid h-[34px] w-[34px] place-items-center rounded-[9px] bg-gradient-to-br from-avatar to-primario font-extrabold">
          N
        </div>
        NutriSaaS
      </div>
      <div className="mb-[18px] flex items-center gap-2.5 rounded-[10px] bg-white/[.06] p-2.5">
        <Avatar nombre={usuario?.nombre ?? ''} />
        <div className="min-w-0">
          <b className="block truncate text-white">{usuario?.nombre}</b>
          <small className="block truncate text-[12px] text-lateral-secundario">
            {usuario?.consultorio} · Nutriólogo
          </small>
        </div>
      </div>
      <nav aria-label="Menú principal">
        {OPCIONES_MENU_NUTRIOLOGO.map(({ etiqueta, ruta, exacta, icono: Icono }) => (
          <NavLink
            key={ruta}
            to={ruta}
            end={exacta}
            className={({ isActive }) => clasesOpcion(isActive || ruta === rutaActiva)}
          >
            <Icono size={18} className="-my-px" aria-hidden="true" />
            {etiqueta}
          </NavLink>
        ))}
      </nav>
      <button type="button" onClick={onCerrarSesion} className={`${clasesOpcion(false)} mt-auto`}>
        <LogOut size={18} className="-my-px" aria-hidden="true" />
        Cerrar sesión
      </button>
    </aside>
  );
}
