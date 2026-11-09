import { useMutation, useQuery } from '@tanstack/react-query';

import { suscripcionKeys } from './suscripcionKeys';
import { suscripcionService } from './suscripcionService';

// El servidor guarda la situación 60 s; no tiene caso preguntarla más seguido.
const TREINTA_SEGUNDOS = 30_000;

export function useSuscripcion() {
  return useQuery({
    queryKey: suscripcionKeys.actual,
    queryFn: suscripcionService.obtener,
    staleTime: TREINTA_SEGUNDOS,
  });
}

export function usePlanesSuscripcion() {
  return useQuery({
    queryKey: suscripcionKeys.planes,
    queryFn: suscripcionService.planes,
    staleTime: TREINTA_SEGUNDOS,
  });
}

export function useSolicitarCambioDePlan() {
  return useMutation({ mutationFn: (solicitud) => suscripcionService.solicitarCambio(solicitud) });
}
