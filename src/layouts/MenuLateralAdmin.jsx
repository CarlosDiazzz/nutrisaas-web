import { LogOut } from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { iniciales } from '../shared/components/ui/Avatar';

import { OPCIONES_MENU_ADMIN } from './menuAdmin';

const clasesOpcion = (activa) =>
  `mb-0.5 flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[14px] ${activa ? 'bg-primario font-semibold text-white' : 'text-lateral-texto hover:bg-white/5'}`;

/**
 * Menú lateral del administrador: el mismo de 236 px del nutriólogo, con el avatar dorado y la etiqueta ADMIN.
 * @param {object} props
 * @param {string} [props.nombre] Nombre completo del administrador.
 * @param {() => void} props.onCerrarSesion
 */
export default function MenuLateralAdmin({ nombre = '', onCerrarSesion }) {
  const [primerNombre] = nombre.split(' ');
  return (
    <aside className="flex w-[236px] shrink-0 flex-col bg-lateral px-3.5 py-[18px] text-lateral-texto">
      <div className="mb-[22px] flex items-center gap-2.5 text-[18px] font-bold text-white">
        <div className="grid h-[34px] w-[34px] place-items-center rounded-[9px] bg-gradient-to-br from-avatar to-primario font-extrabold">
          N
        </div>
        NutriSaaS
      </div>
      <div className="mb-[18px] flex items-center gap-2.5 rounded-[10px] bg-white/[.06] p-2.5">
        <span
          aria-hidden="true"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-admin font-bold text-admin-texto"
        >
          {iniciales(nombre)}
        </span>
        <div className="min-w-0">
          <b className="block truncate text-white">{primerNombre}</b>
          <small className="flex items-center gap-1.5 text-[12px] text-lateral-secundario">
            Administrador
            <span className="rounded-[4px] bg-admin px-1.5 py-px text-[11px] font-extrabold tracking-wide text-admin-texto">
              ADMIN
            </span>
          </small>
        </div>
      </div>
      <nav aria-label="Menú del administrador">
        {OPCIONES_MENU_ADMIN.map(({ etiqueta, ruta, exacta, icono: Icono }) => (
          <NavLink
            key={ruta}
            to={ruta}
            end={exacta}
            className={({ isActive }) => clasesOpcion(isActive)}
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
