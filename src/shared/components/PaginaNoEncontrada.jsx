import { Link } from 'react-router-dom';

/**
 * 404: la ruta no existe para quien la pide. Un nutriólogo que escribe `/admin` ve esta página, no un error ni la
 * pista de que existe un panel de administración.
 * @param {object} props
 * @param {string} props.volverA Ruta a la que lleva el enlace.
 */
export default function PaginaNoEncontrada({ volverA }) {
  return (
    <div className="grid min-h-screen place-items-center bg-fondo px-4">
      <div className="text-center">
        <p className="text-[56px] font-extrabold text-primario">404</p>
        <h1 className="mb-1 text-[20px] font-bold">Página no encontrada</h1>
        <p className="mb-5 text-texto-suave">La página que buscas no existe.</p>
        <Link
          to={volverA}
          className="inline-flex h-[38px] items-center rounded-[9px] bg-primario px-4 text-[14px] font-semibold text-white hover:bg-primario-oscuro"
        >
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}
