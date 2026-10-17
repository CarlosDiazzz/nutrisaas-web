import { Bell, Search } from 'lucide-react';
import { useState } from 'react';
import { useMatches, useNavigate } from 'react-router-dom';

/** Título de la página actual, definido en `handle.titulo` de la ruta. */
function useTituloDePagina() {
  const coincidencias = useMatches();
  const conTitulo = [...coincidencias]
    .reverse()
    .find((coincidencia) => coincidencia.handle?.titulo);
  return conTitulo?.handle.titulo ?? '';
}

/** Barra superior de 62 px: título, buscador de pacientes y notificaciones. */
export default function BarraSuperior() {
  const titulo = useTituloDePagina();
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');

  const buscar = (evento) => {
    evento.preventDefault();
    const termino = busqueda.trim();
    navigate(`/nutriologo/pacientes${termino ? `?q=${encodeURIComponent(termino)}` : ''}`);
  };

  return (
    <header className="flex h-[62px] shrink-0 items-center gap-4 border-b border-borde bg-superficie px-[26px]">
      <h1 className="flex-1 text-[19px] font-bold">{titulo}</h1>
      <form
        role="search"
        onSubmit={buscar}
        className="flex h-[38px] w-[300px] items-center gap-2 rounded-[9px] border border-borde bg-superficie-suave px-3 text-texto-placeholder"
      >
        <Search size={15} aria-hidden="true" />
        <input
          type="search"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          placeholder="Buscar paciente…"
          aria-label="Buscar paciente"
          className="w-full bg-transparent text-[14px] text-texto outline-none placeholder:text-texto-placeholder"
        />
      </form>
      <button
        type="button"
        aria-label="Notificaciones"
        className="relative grid h-[38px] w-[38px] cursor-pointer place-items-center rounded-[9px] border border-borde bg-superficie text-texto"
      >
        <Bell size={16} aria-hidden="true" />
        <i className="absolute right-1.5 top-[5px] h-2 w-2 rounded-full bg-peligro" />
      </button>
    </header>
  );
}
