import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '../../auth/hooks/useSession';
import { consultorioService } from '../services/consultorioService';

import { consultorioKeys } from './consultorioKeys';

export function useConsultorio() {
  return useQuery({ queryKey: consultorioKeys.datos, queryFn: consultorioService.obtener });
}

export function usePerfilProfesional() {
  return useQuery({
    queryKey: consultorioKeys.perfil,
    queryFn: consultorioService.obtenerPerfilProfesional,
  });
}

/**
 * Guarda juntos los datos del consultorio y los profesionales del usuario.
 * El perfil del servidor exige nombre y apellido, así que se reenvían los que ya tiene.
 */
export function useGuardarDatosConsultorio() {
  const queryClient = useQueryClient();
  const { actualizarUsuario } = useSession();

  return useMutation({
    mutationFn: async ({ consultorio, profesional, perfilActual }) => {
      const datosConsultorio = await consultorioService.actualizar(consultorio);
      const perfil = await consultorioService.actualizarPerfilProfesional({
        nombre: perfilActual.nombre,
        primerApellido: perfilActual.primerApellido,
        segundoApellido: perfilActual.segundoApellido,
        ...profesional,
      });
      return { datosConsultorio, perfil };
    },
    onSuccess: ({ datosConsultorio, perfil }) => {
      queryClient.setQueryData(consultorioKeys.datos, datosConsultorio);
      queryClient.setQueryData(consultorioKeys.perfil, perfil);
      // El menú lateral muestra el nombre del consultorio.
      actualizarUsuario({ consultorio: { ...datosConsultorio } });
    },
  });
}

export function useHorarios() {
  return useQuery({
    queryKey: consultorioKeys.horarios,
    queryFn: consultorioService.obtenerHorarios,
  });
}

export function useReemplazarHorarios() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: consultorioService.reemplazarHorarios,
    onSuccess: (horarios) => queryClient.setQueryData(consultorioKeys.horarios, horarios),
  });
}
