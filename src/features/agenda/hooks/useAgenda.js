import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { agendaService } from '../services/agendaService';

export const agendaKeys = {
  citas: ['citas'],
  rango: (filtros) => ['citas', 'rango', filtros],
  nutriologos: ['nutriologos'],
  horarios: ['consultorio', 'horarios'],
  pacientes: (texto) => ['pacientes', 'selector', texto],
};

/** Citas del rango visible; conserva las anteriores mientras se mueve el calendario. */
export function useCitas(filtros) {
  return useQuery({
    queryKey: agendaKeys.rango(filtros),
    queryFn: () => agendaService.listarCitas(filtros),
    enabled: Boolean(filtros.desde && filtros.hasta),
    placeholderData: keepPreviousData,
  });
}

export function useNutriologos() {
  return useQuery({ queryKey: agendaKeys.nutriologos, queryFn: agendaService.listarNutriologos });
}

export function useHorariosAtencion() {
  return useQuery({ queryKey: agendaKeys.horarios, queryFn: agendaService.listarHorarios });
}

export function useBuscarPacientes(texto) {
  return useQuery({
    queryKey: agendaKeys.pacientes(texto),
    queryFn: () => agendaService.buscarPacientes(texto),
    enabled: texto.length > 0,
  });
}

function useMutacionDeCitas(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: agendaKeys.citas });
      queryClient.invalidateQueries({ queryKey: ['inicio'] });
    },
  });
}

export const useCrearCita = () => useMutacionDeCitas(agendaService.crearCita);

export const useReprogramarCita = () =>
  useMutacionDeCitas(({ id, inicio, fin }) => agendaService.reprogramarCita(id, { inicio, fin }));

export const useCambiarEstadoCita = () =>
  useMutacionDeCitas(({ id, estado }) => agendaService.cambiarEstado(id, estado));
