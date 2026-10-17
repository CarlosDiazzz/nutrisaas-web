import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { planesService } from '../services/planesService';

export const planesKeys = {
  todos: ['planes'],
  delPaciente: (pacienteId) => ['planes', 'paciente', String(pacienteId)],
  detalle: (id) => ['planes', 'detalle', String(id)],
  distribucion: (id) => ['planes', 'distribucion', String(id)],
  requerimiento: (solicitud) => ['planes', 'requerimiento', solicitud],
};

export function usePlanesDelPaciente(pacienteId) {
  return useQuery({
    queryKey: planesKeys.delPaciente(pacienteId),
    queryFn: () => planesService.listarDelPaciente(pacienteId),
  });
}

export function useCrearPlan(pacienteId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (solicitud) => planesService.crear(pacienteId, solicitud),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: planesKeys.delPaciente(pacienteId) }),
  });
}

export function usePlan(id) {
  return useQuery({ queryKey: planesKeys.detalle(id), queryFn: () => planesService.obtener(id) });
}

export function useGuardarRequerimiento(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (solicitud) => planesService.guardarRequerimiento(id, solicitud),
    onSuccess: (plan) => {
      queryClient.setQueryData(planesKeys.detalle(id), plan);
      queryClient.invalidateQueries({ queryKey: ['planes', 'paciente'] });
      queryClient.invalidateQueries({ queryKey: planesKeys.distribucion(id) });
    },
  });
}

export function useDistribucion(id) {
  return useQuery({
    queryKey: planesKeys.distribucion(id),
    queryFn: () => planesService.obtenerDistribucion(id),
  });
}

export function useGuardarDistribucion(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (celdas) => planesService.guardarDistribucion(id, celdas),
    onSuccess: (distribucion) =>
      queryClient.setQueryData(planesKeys.distribucion(id), distribucion),
  });
}

/** Vista previa en vivo; conserva el resultado anterior mientras llega el nuevo. */
export function useRequerimiento(solicitud, { habilitada }) {
  return useQuery({
    queryKey: planesKeys.requerimiento(solicitud),
    queryFn: () => planesService.calcularRequerimiento(solicitud),
    placeholderData: keepPreviousData,
    enabled: habilitada,
    retry: false,
  });
}

export function usePacienteDelPlan(pacienteId) {
  return useQuery({
    queryKey: ['planes', 'paciente-datos', String(pacienteId)],
    queryFn: () => planesService.obtenerPaciente(pacienteId),
    enabled: Boolean(pacienteId),
  });
}

/** Consultas del paciente (la más reciente primero) para elegir la medición base. */
export function useConsultasBase(pacienteId) {
  return useQuery({
    queryKey: ['planes', 'consultas', String(pacienteId)],
    queryFn: () => planesService.listarConsultas(pacienteId),
    enabled: Boolean(pacienteId),
  });
}

export function useGruposSmae() {
  return useQuery({
    queryKey: ['planes', 'grupos'],
    queryFn: planesService.listarGrupos,
    staleTime: Infinity,
  });
}

export function useTiemposComida() {
  return useQuery({
    queryKey: ['planes', 'tiempos-comida'],
    queryFn: planesService.listarTiemposComida,
    staleTime: Infinity,
  });
}

export const menuKey = (id) => ['planes', 'menu', String(id)];

export function useMenu(id) {
  return useQuery({ queryKey: menuKey(id), queryFn: () => planesService.obtenerMenu(id) });
}

/** Guarda el menú completo; la respuesta del servidor (porciones, contadores y avisos) reemplaza lo provisional. */
export function useGuardarMenu(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (solicitud) => planesService.guardarMenu(id, solicitud),
    onSuccess: (menu) => queryClient.setQueryData(menuKey(id), menu),
  });
}

export function useCopiarDia(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (solicitud) => planesService.copiarDia(id, solicitud),
    onSuccess: (menu) => queryClient.setQueryData(menuKey(id), menu),
  });
}

export function useAlimentosParaMenu(filtros) {
  return useQuery({
    queryKey: ['planes', 'alimentos-menu', filtros],
    queryFn: () => planesService.buscarAlimentos(filtros),
    placeholderData: keepPreviousData,
  });
}

/** Plantillas o planes de pacientes del consultorio, con búsqueda por nombre. */
export function usePlanesListado(filtros) {
  return useQuery({
    queryKey: ['planes', 'listado', filtros],
    queryFn: () => planesService.listar(filtros),
    placeholderData: keepPreviousData,
  });
}

export function useCrearPlantilla() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (nombre) => planesService.crearPlantilla(nombre),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['planes', 'listado'] }),
  });
}

/** Duplica un plan como plantilla o como borrador de un paciente (la misma operación del servidor). */
export function useDuplicarPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...solicitud }) => planesService.duplicar(id, solicitud),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['planes', 'listado'] });
      queryClient.invalidateQueries({ queryKey: ['planes', 'paciente'] });
    },
  });
}

export function useEliminarPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => planesService.eliminar(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['planes'] }),
  });
}

export function usePacientesParaPlan(texto) {
  return useQuery({
    queryKey: ['planes', 'buscar-pacientes', texto],
    queryFn: () => planesService.buscarPacientes(texto),
    placeholderData: keepPreviousData,
  });
}

/** Activa el plan desde una fecha; el servidor cierra el plan que regía el día anterior. */
export function useActivarPlan(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (desde) => planesService.activar(id, desde),
    onSuccess: (plan) => {
      queryClient.setQueryData(planesKeys.detalle(id), plan);
      queryClient.invalidateQueries({ queryKey: ['planes', 'paciente'] });
      queryClient.invalidateQueries({ queryKey: ['planes', 'listado'] });
    },
  });
}

export function useDescargarPdf(id) {
  return useMutation({ mutationFn: () => planesService.descargarPdf(id) });
}
