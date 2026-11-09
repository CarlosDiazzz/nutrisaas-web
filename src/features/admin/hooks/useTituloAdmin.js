import { useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

/** Pone el título de la barra del administrador mientras la página está abierta (y lo quita al salir). */
export function useTituloAdmin(titulo) {
  const contexto = useOutletContext();
  const establecerTitulo = contexto?.establecerTitulo;
  useEffect(() => {
    if (!establecerTitulo) return undefined;
    establecerTitulo(titulo ?? null);
    return () => establecerTitulo(null);
  }, [establecerTitulo, titulo]);
}
