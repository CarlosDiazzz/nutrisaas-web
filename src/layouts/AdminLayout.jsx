import { useCallback, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';

import { useLogout } from '../features/auth/hooks/useLogout';
import { useSession } from '../features/auth/hooks/useSession';

import MenuLateralAdmin from './MenuLateralAdmin';
import { useTituloDePagina } from './useTituloDePagina';

/**
 * Menú lateral del administrador + título + contenido. Una página puede poner su propio título (por ejemplo, el nombre
 * del consultorio) con `useTituloAdmin`, que usa el contexto del `Outlet`.
 */
export default function AdminLayout() {
  const { usuario } = useSession();
  const cerrarSesion = useLogout();
  const navigate = useNavigate();
  const tituloDeLaRuta = useTituloDePagina();
  const [tituloDeLaPagina, setTituloDeLaPagina] = useState(null);
  const establecerTitulo = useCallback((titulo) => setTituloDeLaPagina(titulo), []);

  const manejarCierreDeSesion = async () => {
    await cerrarSesion();
    navigate('/login');
  };

  return (
    <div className="flex h-screen">
      <MenuLateralAdmin nombre={usuario?.nombreCompleto} onCerrarSesion={manejarCierreDeSesion} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[62px] shrink-0 items-center border-b border-borde bg-superficie px-[26px]">
          <h1 className="text-[19px] font-bold">{tituloDeLaPagina ?? tituloDeLaRuta}</h1>
        </header>
        <main className="flex-1 overflow-y-auto px-[26px] py-6">
          <Outlet context={{ establecerTitulo }} />
        </main>
      </div>
    </div>
  );
}
