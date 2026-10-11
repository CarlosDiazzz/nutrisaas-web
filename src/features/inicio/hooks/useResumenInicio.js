import { useQuery } from '@tanstack/react-query';

import { inicioService } from '../services/inicioService';

export function useResumenInicio() {
  return useQuery({ queryKey: ['inicio', 'resumen'], queryFn: inicioService.obtenerResumen });
}
