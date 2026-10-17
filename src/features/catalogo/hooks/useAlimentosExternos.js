import { useMutation, useQueryClient } from '@tanstack/react-query';

import { catalogoService } from '../services/catalogoService';

/** La búsqueda externa solo corre al pulsar el botón (nunca mientras se escribe), por eso es una mutación. */
export function useBuscarExterno() {
  return useMutation({ mutationFn: catalogoService.buscarExterno });
}

export function useProductoExterno() {
  return useMutation({ mutationFn: catalogoService.obtenerProductoExterno });
}

export function useSugerirPorcion() {
  return useMutation({ mutationFn: catalogoService.sugerirPorcion });
}

const invalidarAlimentos = (queryClient) =>
  queryClient.invalidateQueries({ queryKey: ['catalogo', 'alimentos'] });

/** Importa o crea (id nulo) y edita (con id) un alimento del consultorio. */
export function useGuardarAlimento(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (solicitud) =>
      id
        ? catalogoService.actualizarAlimento(id, solicitud)
        : catalogoService.crearAlimento(solicitud),
    onSuccess: () => invalidarAlimentos(queryClient),
  });
}

export function useEliminarAlimento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => catalogoService.eliminarAlimento(id),
    onSuccess: () => invalidarAlimentos(queryClient),
  });
}
