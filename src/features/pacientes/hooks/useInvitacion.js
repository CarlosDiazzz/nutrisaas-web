import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { pacientesService } from '../services/pacientesService';

import { pacientesKeys } from './pacientesKeys';

export function useInvitacion(pacienteId) {
  return useQuery({
    queryKey: pacientesKeys.invitacion(pacienteId),
    queryFn: () => pacientesService.obtenerInvitacion(pacienteId),
  });
}

/** Crea o reenvía la invitación (si ya había una cuenta, restablece el acceso). */
export function useInvitar(pacienteId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (email) => pacientesService.invitar(pacienteId, email),
    onSuccess: (estado) => queryClient.setQueryData(pacientesKeys.invitacion(pacienteId), estado),
  });
}

export function useRevocarInvitacion(pacienteId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => pacientesService.revocarInvitacion(pacienteId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: pacientesKeys.invitacion(pacienteId) }),
  });
}
