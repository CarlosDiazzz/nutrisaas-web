import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { catalogoService } from '../services/catalogoService';

export const catalogoKeys = {
  grupos: ['catalogo', 'grupos'],
  alimentos: (filtros) => ['catalogo', 'alimentos', filtros],
};

/** Grupos y subgrupos: no cambian mientras la aplicación está abierta. */
export function useGrupos() {
  return useQuery({
    queryKey: catalogoKeys.grupos,
    queryFn: catalogoService.listarGrupos,
    staleTime: Infinity,
  });
}

/** Alimentos con búsqueda y filtros; conserva la página anterior mientras llega la nueva. */
export function useAlimentos(filtros) {
  return useQuery({
    queryKey: catalogoKeys.alimentos(filtros),
    queryFn: () => catalogoService.listarAlimentos(filtros),
    placeholderData: keepPreviousData,
  });
}

/** Unidades de medida (medida casera): no cambian mientras la aplicación está abierta. */
export function useUnidades() {
  return useQuery({
    queryKey: ['catalogo', 'unidades'],
    queryFn: catalogoService.listarUnidades,
    staleTime: Infinity,
  });
}
