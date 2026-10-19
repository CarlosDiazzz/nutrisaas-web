import { useQuery } from '@tanstack/react-query';

import { pacientesService } from '../services/pacientesService';

import { pacientesKeys } from './pacientesKeys';

/** Serie de peso del paciente (consultas y registros propios) con su resumen; la misma que ve en la app. */
export function useProgreso(pacienteId) {
  return useQuery({
    queryKey: pacientesKeys.progreso(pacienteId),
    queryFn: () => pacientesService.obtenerProgreso(pacienteId),
  });
}
