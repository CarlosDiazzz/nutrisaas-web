import { NavLink, Outlet, useNavigate } from 'react-router-dom';

import { useSession } from '../features/auth/hooks/useSession';

import { OPCIONES_MENU_NUTRIOLOGO } from './menuNutriologo';

const clasesEnlace = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-emerald-100 text-emerald-800' : 'text-slate-700 hover:bg-slate-100'}`;

export default function NutriologoLayout() {
  const { cerrarSesion } = useSession();
  const navigate = useNavigate();

  const manejarCierreDeSesion = () => {
    cerrarSesion();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <nav
        aria-label="Menú principal"
        className="flex w-64 flex-col gap-1 border-r border-slate-200 bg-white p-4"
      >
        <p className="mb-4 text-lg font-bold text-emerald-700">NutriSaaS</p>
        {OPCIONES_MENU_NUTRIOLOGO.map(({ etiqueta, ruta, exacta }) => (
          <NavLink key={ruta} to={ruta} end={exacta} className={clasesEnlace}>
            {etiqueta}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={manejarCierreDeSesion}
          className="mt-auto rounded-md px-3 py-2 text-left text-sm font-medium text-red-700 hover:bg-red-50"
        >
          Cerrar sesión
        </button>
      </nav>
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
