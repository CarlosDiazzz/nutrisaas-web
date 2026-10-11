import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { pacientesService } from '../services/pacientesService';

import { pacientesKeys } from './pacientesKeys';

export function useConsultas(pacienteId) {
  return useQuery({
    queryKey: pacientesKeys.consultas(pacienteId),
    queryFn: () => pacientesService.listarConsultas(pacienteId),
  });
}

/** Al guardar una consulta se refrescan el historial, el listado de pacientes y la agenda (la cita pasa a ATENDIDA). */
export function useRegistrarConsulta(pacienteId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (datos) => pacientesService.registrarConsulta(pacienteId, datos),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: pacientesKeys.consultas(pacienteId) });
      queryClient.invalidateQueries({ queryKey: ['pacientes', 'lista'] });
      queryClient.invalidateQueries({ queryKey: ['citas'] });
      queryClient.invalidateQueries({ queryKey: ['inicio'] });
    },
  });
}
