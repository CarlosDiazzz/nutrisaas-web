import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { pacientesService } from '../services/pacientesService';

import { pacientesKeys } from './pacientesKeys';

/** Listado paginado con búsqueda; conserva la página anterior mientras llega la nueva. */
export function usePacientes(filtros) {
  return useQuery({
    queryKey: pacientesKeys.lista(filtros),
    queryFn: () => pacientesService.listar(filtros),
    placeholderData: keepPreviousData,
  });
}

export function usePaciente(id) {
  return useQuery({
    queryKey: pacientesKeys.detalle(id),
    queryFn: () => pacientesService.obtener(id),
  });
}

export function useCrearPaciente() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: pacientesService.crear,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: pacientesKeys.todos }),
  });
}

export function useActualizarPaciente(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (datos) => pacientesService.actualizar(id, datos),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: pacientesKeys.todos }),
  });
}

export function useDarDeBajaPaciente() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: pacientesService.darDeBaja,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: pacientesKeys.todos }),
  });
}
