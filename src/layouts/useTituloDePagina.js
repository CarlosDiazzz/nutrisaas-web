import { useMatches } from 'react-router-dom';

/** Título de la página actual, definido en `handle.titulo` de la ruta. */
export function useTituloDePagina() {
  const coincidencias = useMatches();
  const conTitulo = [...coincidencias]
    .reverse()
    .find((coincidencia) => coincidencia.handle?.titulo);
  return conTitulo?.handle.titulo ?? '';
}
