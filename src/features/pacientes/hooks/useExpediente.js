import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { pacientesService } from '../services/pacientesService';

import { pacientesKeys } from './pacientesKeys';

export function useExpediente(pacienteId) {
  return useQuery({
    queryKey: pacientesKeys.expediente(pacienteId),
    queryFn: () => pacientesService.obtenerExpediente(pacienteId),
  });
}

export function useActualizarExpediente(pacienteId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (datos) => pacientesService.actualizarExpediente(pacienteId, datos),
    onSuccess: (expediente) =>
      queryClient.setQueryData(pacientesKeys.expediente(pacienteId), expediente),
  });
}

export function useNivelesActividad() {
  return useQuery({
    queryKey: pacientesKeys.niveles,
    queryFn: pacientesService.listarNivelesActividad,
    staleTime: Infinity,
  });
}

export function useAlergias(pacienteId) {
  return useQuery({
    queryKey: pacientesKeys.alergias(pacienteId),
    queryFn: () => pacientesService.listarAlergias(pacienteId),
  });
}

export function useAgregarAlergia(pacienteId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (datos) => pacientesService.agregarAlergia(pacienteId, datos),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: pacientesKeys.alergias(pacienteId) }),
  });
}

export function useQuitarAlergia(pacienteId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (alergiaId) => pacientesService.quitarAlergia(pacienteId, alergiaId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: pacientesKeys.alergias(pacienteId) }),
  });
}
