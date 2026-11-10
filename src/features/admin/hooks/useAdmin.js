import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { adminService } from '../services/adminService';

import { adminKeys } from './adminKeys';

export const useResumen = () =>
  useQuery({ queryKey: adminKeys.resumen, queryFn: adminService.resumen });

export const useConsultoriosPorMes = (meses) =>
  useQuery({
    queryKey: adminKeys.serie(meses),
    queryFn: () => adminService.consultoriosPorMes(meses),
  });

/** Los filtros van en la dirección: al cambiarlos se conserva la tabla anterior mientras llega la nueva. */
export const useConsultorios = (filtros) =>
  useQuery({
    queryKey: adminKeys.consultorios(filtros),
    queryFn: () => adminService.listarConsultorios(filtros),
    placeholderData: keepPreviousData,
  });

export const useConsultorio = (id) =>
  useQuery({
    queryKey: adminKeys.consultorio(id),
    queryFn: () => adminService.obtenerConsultorio(id),
  });

export const usePeriodos = (id) =>
  useQuery({ queryKey: adminKeys.periodos(id), queryFn: () => adminService.periodos(id) });

export const usePlanes = () =>
  useQuery({ queryKey: adminKeys.planes, queryFn: adminService.listarPlanes });

export const useBitacora = (filtros) =>
  useQuery({
    queryKey: adminKeys.bitacora(filtros),
    queryFn: () => adminService.bitacora(filtros),
    placeholderData: keepPreviousData,
  });

/** Cualquier cambio del administrador deja desactualizado todo lo que muestra el panel. */
function useMutacion(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.todo }),
  });
}

export const useRegistrarPago = (id) => useMutacion((pago) => adminService.registrarPago(id, pago));
export const useCambiarPlan = (id) => useMutacion((planId) => adminService.cambiarPlan(id, planId));
export const useSuspender = (id) => useMutacion((motivo) => adminService.suspender(id, motivo));
export const useReactivar = (id) => useMutacion(() => adminService.reactivar(id));
export const useCrearPlan = () => useMutacion((plan) => adminService.crearPlan(plan));
export const useEditarPlan = () => useMutacion(({ id, plan }) => adminService.editarPlan(id, plan));
